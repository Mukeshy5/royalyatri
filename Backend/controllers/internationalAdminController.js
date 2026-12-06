const LocalizedPage = require('../models/LocalizedPage')
const TourPackage = require('../models/TourPackage')
const TranslationSource = require('../models/TranslationSource')
const { getRates } = require('../services/exchangeRateService')
const { baseCurrency, getSettings, languageCode, saveSettings, validateSettings } = require('../services/internationalSettings')

const pathPattern = /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?)?$/
const tourFields = ['name', 'region', 'duration', 'tag', 'summary']
const textFields = { title: 180, description: 600, imageAlt: 300, focusKeyword: 150, slug: 250, canonicalPath: 300 }

async function readSettings(_request, response) {
  const settings = await getSettings()
  const rates = await getRates(settings.exchangeRefreshHours)
  response.json({ data: settings, baseCurrency, rates, translationProviderConfigured: Boolean(process.env.DEEPL_API_KEY),
    providers: process.env.FX_FRANKFURTER_PROVIDERS || '' })
}

async function updateSettings(request, response) {
  const settings = validateSettings(request.body)
  if (!settings) return response.status(400).json({ message: 'Check the languages, default language, enabled currencies and refresh interval.' })
  return response.json({ data: await saveSettings(settings) })
}

async function refreshRates(_request, response) {
  const settings = await getSettings()
  response.json({ data: await getRates(settings.exchangeRefreshHours, true) })
}

async function listPages(_request, response) {
  response.json({ data: await TranslationSource.find().select('_id title').sort({ _id: 1 }).lean() })
}

async function getPage(request, response) {
  const { language, path } = request.query
  if (!languageCode.test(language ?? '') || typeof path !== 'string') return response.status(400).json({ message: 'Choose a page and language.' })
  const [source, record] = await Promise.all([
    TranslationSource.findById(path).lean(),
    LocalizedPage.findOne({ language, path }).lean({ flattenMaps: true }),
  ])
  if (!source) return response.status(404).json({ message: 'Import the source catalogue to edit this page.' })
  return response.json({ source, data: record })
}

async function savePage(request, response) {
  const { path, language, messages, published, index } = request.body ?? {}
  const settings = await getSettings()
  if (typeof path !== 'string' || !settings.languages.some(({ code }) => code === language) ||
    typeof published !== 'boolean' || typeof index !== 'boolean') {
    return response.status(400).json({ message: 'Choose a valid language and page.' })
  }
  const source = await TranslationSource.findById(path).lean()
  if (!source) return response.status(404).json({ message: 'Import the source catalogue to edit this page.' })
  const entry = { published, index }
  for (const [field, max] of Object.entries(textFields)) {
    const value = request.body[field] ?? ''
    if (typeof value !== 'string' || value.length > max ||
      (value && (field === 'slug' || field === 'canonicalPath') && !pathPattern.test(value)) ||
      (field === 'slug' && value && (path === '/' || value === '/' || value.endsWith('/')))) {
      return response.status(400).json({ message: 'Check the value of ' + field + '.' })
    }
    entry[field] = value.trim()
  }
  if (!Array.isArray(messages) || messages.length > source.messages.length) {
    return response.status(400).json({ message: 'Invalid page translations.' })
  }
  const keys = new Set(source.messages)
  const seen = new Set()
  const translated = []
  for (const row of messages) {
    if (!Array.isArray(row) || !keys.has(row[0]) || seen.has(row[0]) ||
      typeof row[1] !== 'string' || row[1].length > 4000) {
      return response.status(400).json({ message: 'One or more translation entries are invalid.' })
    }
    seen.add(row[0])
    if (row[1].trim()) translated.push(row)
  }
  if (language !== 'en' && published && (!entry.title || !entry.description || !entry.imageAlt || translated.length !== keys.size)) {
    return response.status(400).json({ message: 'Complete every translation and the localized metadata before publishing.' })
  }
  // MongoDB map keys cannot contain dots, which are common in English sentences.
  entry.messages = Object.fromEntries(translated.map(([key, value]) => [Buffer.from(key).toString('base64url'), value]))
  const saved = await LocalizedPage.findOneAndUpdate({ path, language }, { $set: entry },
    { upsert: true, returnDocument: 'after', runValidators: true }).lean({ flattenMaps: true })
  return response.json({ data: saved })
}

async function listTours(_request, response) {
  response.json({ data: await TourPackage.find().sort({ name: 1 }).lean({ flattenMaps: true }) })
}

async function saveTour(request, response) {
  const { language, ...body } = request.body ?? {}
  const settings = await getSettings()
  if (!settings.languages.some(({ code }) => code === language && code !== 'en') ||
    tourFields.some((field) => typeof body[field] !== 'string' || body[field].length > 2000 ||
      (field !== 'tag' && !body[field].trim()))) {
    return response.status(400).json({ message: 'Complete all package fields for a supported language.' })
  }
  const value = Object.fromEntries(tourFields.map((field) => [field, body[field].trim()]))
  const tour = await TourPackage.findOneAndUpdate({ catalogueId: request.params.id },
    { $set: { ['translations.' + language]: value } }, { returnDocument: 'after', runValidators: true }).lean()
  if (!tour) return response.status(404).json({ message: 'Package not found.' })
  return response.json({ data: value })
}

async function translatePage(request, response) {
  const { language, path } = request.body ?? {}
  if (!process.env.DEEPL_API_KEY) return response.status(503).json({ message: 'Configure the server translation key to generate a draft.' })
  const settings = await getSettings()
  if (typeof path !== 'string' || !settings.languages.some(({ code }) => code === language && code !== 'en')) {
    return response.status(400).json({ message: 'Choose a valid language and page.' })
  }
  const source = await TranslationSource.findById(path).lean()
  if (!source) return response.status(404).json({ message: 'Import the source catalogue to edit this page.' })
  const copy = [source.title, source.description, source.imageAlt, ...source.messages]
  const key = process.env.DEEPL_API_KEY
  const endpoint = key.endsWith(':fx') ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate'
  const translated = []
  try {
    for (let index = 0; index < copy.length; index += 40) {
      const chunk = copy.slice(index, index + 40)
      const result = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: 'DeepL-Auth-Key ' + key, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({ text: chunk, source_lang: 'EN', target_lang: language.toUpperCase(),
          model_type: 'quality_optimized' }),
      })
      if (!result.ok) throw new Error('Provider rejected the request.')
      const { translations } = await result.json()
      if (translations?.length !== chunk.length || translations.some(({ text }) => typeof text !== 'string')) {
        throw new Error('Unexpected translation response.')
      }
      translated.push(...translations.map(({ text }) => text))
    }
  } catch {
    return response.status(502).json({ message: 'The translation provider could not finish this draft.' })
  }
  const [title, description, imageAlt, ...messages] = translated
  return response.json({ data: { title, description, imageAlt, messages: source.messages.map((message, i) => [message, messages[i]]) } })
}

module.exports = { getPage, listPages, listTours, readSettings, refreshRates, savePage, saveTour, translatePage, updateSettings }
