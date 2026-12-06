const mongoose = require('mongoose')
const ExchangeRates = require('../models/ExchangeRates')
const { baseCurrency, supportedCurrencies } = require('./internationalSettings')

const source = 'Frankfurter'
const foreignCurrencies = supportedCurrencies.filter((code) => code !== baseCurrency)
const dayMs = 86_400_000
const retryMs = 5 * 60_000
const fallback = { quotes: { INR: 1 }, date: null, fetchedAt: null, status: 'unavailable' }

function parseRates(rows, now = Date.now()) {
  if (!Array.isArray(rows)) throw new Error('Invalid exchange rate response.')
  const quotes = {}
  for (const code of foreignCurrencies) {
    const row = rows.find(({ base, quote, rate, date }) => base === baseCurrency && quote === code &&
      Number.isFinite(rate) && rate > 0 && /^\d{4}-\d{2}-\d{2}$/.test(date))
    const timestamp = Date.parse(row?.date)
    if (!Number.isFinite(timestamp) || timestamp > now + dayMs || now - timestamp >= 7 * dayMs) {
      throw new Error('The exchange rate provider returned missing or outdated reference rates.')
    }
    quotes[code] = row
  }
  const dates = Object.values(quotes).map(({ date }) => date).sort()
  return { quotes: { INR: 1, ...Object.fromEntries(Object.entries(quotes).map(([code, { rate }]) => [code, rate])) },
    date: dates[0], fetchedAt: new Date(now).toISOString() }
}

function createRateCache({ load, save, fetchRates, now = Date.now }) {
  let cached
  let nextAttempt = 0
  let pending
  let failed = false
  async function refresh(intervalMs) {
    if (!cached) {
      try { cached = await load() } catch { /* A provider refresh can still succeed. */ }
    }
    if (now() < nextAttempt || (!failed && cached && now() - Date.parse(cached.fetchedAt) < intervalMs)) return
    try {
      const result = parseRates(await fetchRates(), now())
      if (!cached || result.date >= cached.date) {
        cached = result
        try { await save(result) } catch { /* The in-process cache remains available. */ }
      }
      failed = false
      nextAttempt = 0
    } catch {
      failed = true
      nextAttempt = now() + retryMs
    }
  }
  return async function getRates(refreshHours = 12, force = false) {
    const intervalMs = refreshHours * 3_600_000
    if (force && now() >= nextAttempt) failed = true
    pending ??= refresh(intervalMs).finally(() => { pending = undefined })
    await pending
    if (!cached || now() - Date.parse(cached.date) >= 7 * dayMs) return { ...fallback, source }
    return { ...cached, source, status: failed || now() - Date.parse(cached.fetchedAt) >= intervalMs ? 'cached' : 'current' }
  }
}

const getRates = createRateCache({
  async load() {
    if (mongoose.connection.readyState !== 1) return null
    const document = await ExchangeRates.findById(baseCurrency).lean({ flattenMaps: true })
    return document && { date: document.date, quotes: document.quotes, fetchedAt: document.fetchedAt }
  },
  async save(result) {
    if (mongoose.connection.readyState !== 1) return
    await ExchangeRates.updateOne({ _id: baseCurrency, date: { $not: { $gt: result.date } } },
      { $set: result }, { upsert: true })
  },
  async fetchRates() {
    const url = new URL('https://api.frankfurter.dev/v2/rates')
    url.searchParams.set('base', baseCurrency)
    url.searchParams.set('quotes', foreignCurrencies.join(','))
    if (process.env.FX_FRANKFURTER_PROVIDERS) url.searchParams.set('providers', process.env.FX_FRANKFURTER_PROVIDERS)
    const response = await fetch(url, { signal: AbortSignal.timeout(4500) })
    if (!response.ok) throw new Error('The exchange rate provider could not return rates.')
    return response.json()
  },
})

module.exports = { createRateCache, getRates, parseRates }
