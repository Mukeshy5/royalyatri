const mongoose = require('mongoose')
const InternationalSettings = require('../models/InternationalSettings')

const baseCurrency = 'INR'
const supportedCurrencies = ['INR', 'USD', 'GBP', 'EUR']
const languageCode = /^[a-z]{2,3}(?:-[A-Z]{2})?$/
const defaults = {
  defaultLanguage: 'en',
  languages: [
    { code: 'en', name: 'English', flag: '🇬🇧', enabled: true },
    { code: 'fr', name: 'Français', flag: '🇫🇷', enabled: true },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪', enabled: true },
    { code: 'es', name: 'Español', flag: '🇪🇸', enabled: true },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', enabled: true },
  ],
  currencies: supportedCurrencies,
  exchangeRefreshHours: 12,
}

let cached
let pending

async function getSettings() {
  if (mongoose.connection.readyState !== 1) return defaults
  if (cached && Date.now() - cached.time < 60_000) return cached.value
  pending ??= InternationalSettings.findById('site').lean().then((record) => {
    const value = record ? {
      defaultLanguage: record.defaultLanguage,
      languages: record.languages,
      currencies: record.currencies,
      exchangeRefreshHours: record.exchangeRefreshHours,
    } : defaults
    cached = { time: Date.now(), value }
    return value
  }).finally(() => { pending = undefined })
  return pending
}

function validateSettings(body = {}) {
  const { currencies, defaultLanguage, exchangeRefreshHours, languages } = body
  if (!Array.isArray(languages) || languages.length > 30 ||
    languages.some((entry) => !entry || !languageCode.test(entry.code ?? '') ||
      typeof entry.name !== 'string' || !entry.name.trim() || entry.name.length > 60 ||
      typeof entry.flag !== 'string' || entry.flag.length > 12 || typeof entry.enabled !== 'boolean') ||
    new Set(languages.map(({ code }) => code)).size !== languages.length ||
    !languages.some(({ code, enabled }) => code === 'en' && enabled) ||
    !languages.some(({ code, enabled }) => code === defaultLanguage && enabled)) return null
  if (!Array.isArray(currencies) || !currencies.includes(baseCurrency) ||
    new Set(currencies).size !== currencies.length || currencies.some((code) => !supportedCurrencies.includes(code)) ||
    !Number.isInteger(exchangeRefreshHours) || exchangeRefreshHours < 1 || exchangeRefreshHours > 48) return null
  return {
    currencies, defaultLanguage, exchangeRefreshHours,
    languages: languages.map(({ code, name, flag, enabled }) => ({ code, name: name.trim(), flag, enabled })),
  }
}

async function saveSettings(value) {
  if (pending) await pending
  await InternationalSettings.updateOne({ _id: 'site' }, { $set: value }, { upsert: true, runValidators: true })
  cached = undefined
  return value
}

module.exports = { baseCurrency, defaults, getSettings, languageCode, saveSettings, supportedCurrencies, validateSettings }
