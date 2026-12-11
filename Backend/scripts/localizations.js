require('dotenv').config()
const { readFile, writeFile } = require('node:fs/promises')
const mongoose = require('mongoose')
const InternationalSettings = require('../models/InternationalSettings')
const LocalizedPage = require('../models/LocalizedPage')
const TranslationSource = require('../models/TranslationSource')
const getMongoUri = require('../config/mongoUri')
const { defaults } = require('../services/internationalSettings')

async function run(mode, file) {
  if (!['import', 'export'].includes(mode) || !file) {
    throw new Error('Usage: node scripts/localizations.js import|export <file>')
  }
  await mongoose.connect(getMongoUri(), {
    dbName: process.env.MONGODB_DATABASE || 'royalyatri',
  })
  try {
    if (mode === 'import') {
      const { pages: catalogue, translations } = JSON.parse(await readFile(file, 'utf8'))
      const operations = Object.entries(catalogue).map(([_id, source]) => ({
        updateOne: { filter: { _id }, update: { $set: source }, upsert: true },
      }))
      if (operations.length) await TranslationSource.bulkWrite(operations)
      await LocalizedPage.init()
      const seed = Object.entries(translations).flatMap(([language, pages]) => Object.entries(pages).map(([path, entry]) => ({
        updateOne: {
          filter: { language, path },
          update: { $setOnInsert: {
            ...entry, messages: Object.fromEntries(Object.entries(entry.messages)
              .filter(([message]) => catalogue[path].messages.includes(message))
              .map(([message, value]) => [Buffer.from(message).toString('base64url'), value])),
          } },
          upsert: true,
        },
      })))
      if (seed.length) await LocalizedPage.bulkWrite(seed)
      console.log('Imported ' + operations.length + ' source pages.')
      return
    }
    const settings = await InternationalSettings.findById('site').lean() ?? defaults
    const records = await LocalizedPage.find().lean()
    const translations = {}
    for (const { language, path, messages, title, description, imageAlt, focusKeyword, slug, canonicalPath, index, published } of records) {
      translations[language] ??= {}
      if (!settings.languages.some(({ code, enabled }) => code === language && enabled)) {
        if (slug) translations[language][path] = { slug, published: false }
        continue
      }
      translations[language][path] = {
        published, requireCoverage: language !== 'en', title, description, imageAlt, focusKeyword, slug, canonicalPath, index,
        messages: Object.fromEntries(Object.entries(messages ?? {}).map(([key, value]) => [Buffer.from(key, 'base64url').toString(), value])),
      }
    }
    await writeFile(file, JSON.stringify({ languages: settings.languages, defaultLanguage: settings.defaultLanguage, translations }, null, 2) + '\n')
    console.log('Exported the publication snapshot.')
  } finally {
    await mongoose.disconnect()
  }
}

run(...process.argv.slice(2)).catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
