const jwt = require('jsonwebtoken')
const { baseCurrency } = require('./internationalSettings')

const options = { algorithm: 'HS256', audience: 'royalyatri-enquiry-price', issuer: 'royalyatri-api' }
const signedFields = ['catalogueId', 'baseCurrency', 'baseAmount', 'displayCurrency', 'displayAmount', 'rate', 'rateDate']

function createPriceSnapshot(tour, currency, rates) {
  const rate = rates.quotes[currency]
  if (typeof rate !== 'number' || rate <= 0 || !Number.isFinite(tour.price) || tour.price <= 0) return null
  const snapshot = {
    catalogueId: tour.catalogueId,
    baseCurrency,
    baseAmount: tour.price,
    displayCurrency: currency,
    displayAmount: Math.round(tour.price * rate * 100) / 100,
    rate,
    rateDate: currency === baseCurrency ? null : rates.date,
  }
  return {
    ...snapshot,
    token: jwt.sign(snapshot, process.env.JWT_SECRET, { ...options, expiresIn: '30m' }),
  }
}

function readPriceSnapshot(token) {
  if (typeof token !== 'string' || token.length > 2000) return null
  try {
    const value = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: [options.algorithm], audience: options.audience, issuer: options.issuer,
    })
    return Object.fromEntries(signedFields.map((field) => [field, value[field]]))
  } catch {
    return null
  }
}

module.exports = { createPriceSnapshot, readPriceSnapshot }
