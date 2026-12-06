const express = require('express')
const TourPackage = require('../models/TourPackage')
const databaseRequired = require('../middleware/databaseRequired')
const { baseCurrency, getSettings } = require('../services/internationalSettings')
const { getRates } = require('../services/exchangeRateService')
const { createPriceSnapshot } = require('../services/priceSnapshot')

const router = express.Router()
const euroCountries = new Set('AD AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT MC ME NL NO PL PT RO SM SK SI ES SE CH VA XK'.split(' '))

router.get('/', async (request, response) => {
  const settings = await getSettings()
  const rates = await getRates(settings.exchangeRefreshHours)
  const header = process.env.FX_COUNTRY_HEADER
  const rawCountry = header ? request.get(header) : null
  const country = /^[a-z]{2}$/i.test(rawCountry ?? '') ? rawCountry.toUpperCase() : null
  const suggestedCurrency = country === 'US' ? 'USD' : country === 'GB' ? 'GBP'
    : euroCountries.has(country) ? 'EUR' : baseCurrency
  response.set('Cache-Control', 'private, no-store').json({
    baseCurrency, currencies: settings.currencies, country,
    suggestedCurrency: settings.currencies.includes(suggestedCurrency) ? suggestedCurrency : baseCurrency,
    rates: { ...rates, quotes: Object.fromEntries(Object.entries(rates.quotes).filter(([code]) => settings.currencies.includes(code))) },
  })
})

router.get('/price/:catalogueId', databaseRequired, async (request, response) => {
  response.set('Cache-Control', 'no-store')
  const { catalogueId } = request.params
  if (!/^[\w-]{1,100}$/.test(catalogueId)) return response.status(400).json({ message: 'Invalid package.' })
  const [settings, tour] = await Promise.all([
    getSettings(), TourPackage.findOne({ catalogueId }).select('catalogueId price').lean(),
  ])
  if (!tour) return response.status(404).json({ message: 'This package is no longer available.' })
  const currency = request.query.currency ?? baseCurrency
  if (!settings.currencies.includes(currency)) return response.status(400).json({ message: 'This currency is unavailable.' })
  const rates = currency === baseCurrency ? { quotes: { INR: 1 } } : await getRates(settings.exchangeRefreshHours)
  const snapshot = createPriceSnapshot(tour, currency, rates)
  if (!snapshot) return response.status(503).json({ message: 'This price is temporarily unavailable.' })
  return response.json({ data: snapshot })
})

module.exports = router
