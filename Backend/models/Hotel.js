const mongoose = require('mongoose')

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const categories = ['budget', 'luxury', 'heritage', 'boutique', 'resort', 'family', 'airport', 'city']
const amenities = ['wifi', 'pool', 'restaurant', 'spa', 'parking', 'gym', 'airport-transfer', 'accessible-rooms']
const date = /^\d{4}-\d{2}-\d{2}$/
const isDay = (value) => date.test(value) && new Date(value).toJSON()?.slice(0, 10) === value
const isHttps = (value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}
const digits = (min, max) => ({ type: Number, required: true, min, max, validate: Number.isInteger })
const text = (maxlength) => ({ type: String, required: true, trim: true, maxlength })
const link = { ...text(500), validate: isHttps }

const reviewSchema = new mongoose.Schema({
  score: { type: Number, required: true, min: 1, max: 5 },
  count: digits(1, 10_000_000),
  source: text(80),
  url: link,
}, { _id: false })

const classificationSchema = new mongoose.Schema({
  stars: digits(1, 5),
  authority: text(100),
  url: link,
  validThrough: { type: String, validate: isDay },
}, { _id: false })

const nightSchema = new mongoose.Schema({
  date: { type: String, required: true, validate: isDay },
  rooms: digits(0, 500),
  priceInr: digits(1, 1_000_000),
}, { _id: false })

const planSchema = new mongoose.Schema({
  name: text(100),
  guestsPerRoom: digits(1, 12),
  validUntil: { type: Date, required: true },
  nights: {
    type: [nightSchema],
    validate: (nights) => nights.length <= 400 && new Set(nights.map(({ date }) => date)).size === nights.length,
  },
}, { _id: false })

const hotelSchema = new mongoose.Schema({
  slug: { ...text(90), match: slug, unique: true },
  market: { ...text(50), match: slug },
  name: text(120),
  description: { ...text(1200), minlength: 60 },
  locality: text(100),
  city: text(80),
  region: text(80),
  website: link,
  categories: { type: [{ type: String, enum: categories }], validate: (values) => values.length > 0 },
  amenities: [{ type: String, enum: amenities }],
  classification: classificationSchema,
  rating: reviewSchema,
  published: { type: Boolean, default: false },
  inventory: { type: [planSchema], select: false, validate: (plans) => plans.length <= 20 },
}, { timestamps: true })

hotelSchema.index({ published: 1, market: 1, name: 1 })
hotelSchema.index({ published: 1, categories: 1 })

const publicFields = {
  _id: 0, slug: 1, market: 1, name: 1, description: 1, locality: 1, city: 1, region: 1, website: 1,
  categories: 1, amenities: 1, classification: 1, rating: 1,
}

module.exports = { Hotel: mongoose.model('Hotel', hotelSchema), publicFields, categories, amenities, isDay, slug }
