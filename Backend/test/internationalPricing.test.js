const assert = require('node:assert/strict')
const { randomBytes } = require('node:crypto')
const test = require('node:test')
const { createRateCache, parseRates } = require('../services/exchangeRateService')
const { defaults, validateSettings } = require('../services/internationalSettings')
const { createPriceSnapshot, readPriceSnapshot } = require('../services/priceSnapshot')

const hour = 3_600_000
const start = Date.parse('2026-12-04T12:00:00Z')
const fixture = (date = '2026-12-04') => ['USD', 'GBP', 'EUR'].map((quote, index) => ({
  base: 'INR', quote, rate: (index + 1) / 100, date,
}))

test('rate cache shares an in-flight refresh and uses dated rates during an outage', async () => {
  let time = start
  let attempts = 0
  let saved
  const rates = createRateCache({
    now: () => time,
    load: async () => null,
    save: async (result) => { saved = result },
    fetchRates: async () => {
      attempts += 1
      if (attempts > 1) throw new Error('Provider unavailable')
      return fixture()
    },
  })
  const [first, second] = await Promise.all([rates(), rates()])
  assert.deepEqual(first, second)
  assert.equal(attempts, 1)
  assert.equal(first.status, 'current')
  assert.equal(saved.quotes.GBP, 0.02)
  time += 13 * hour
  assert.equal((await rates()).status, 'cached')
  assert.equal((await rates()).quotes.GBP, 0.02)
  assert.equal(attempts, 2)
  time += 7 * 24 * hour
  const expired = await rates()
  assert.equal(expired.status, 'unavailable')
  assert.deepEqual(expired.quotes, { INR: 1 })
})

test('validates source rate dates, supported currencies and default language', () => {
  assert.throws(() => parseRates(fixture('2026-10-01'), start))
  assert.throws(() => parseRates(fixture().slice(1), start))
  assert.equal(validateSettings(defaults).defaultLanguage, 'en')
  assert.equal(validateSettings({ ...defaults, currencies: ['USD'] }), null)
  assert.equal(validateSettings({ ...defaults, defaultLanguage: 'jp' }), null)
})

test('persists the exact signed indicative amount independently of newer rates', () => {
  const previous = process.env.JWT_SECRET
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  try {
    const tour = { catalogueId: 'real-catalogue-id', price: 54900 }
    const locked = createPriceSnapshot(tour, 'USD', { quotes: { USD: 0.012345 }, date: '2026-12-04' })
    const newer = createPriceSnapshot({ ...tour, price: 55100 }, 'USD', { quotes: { USD: 0.012 }, date: '2026-12-05' })
    const { token, ...snapshot } = locked
    assert.equal(snapshot.displayAmount, 677.74)
    assert.deepEqual(readPriceSnapshot(token), snapshot)
    assert.notEqual(newer.displayAmount, snapshot.displayAmount)
    assert.equal(readPriceSnapshot(token.slice(0, -1) + '!'), null)
    assert.equal(createPriceSnapshot(tour, 'EUR', { quotes: { INR: 1 } }), null)
  } finally {
    if (previous === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = previous
  }
})
