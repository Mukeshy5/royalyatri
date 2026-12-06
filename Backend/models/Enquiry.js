const mongoose = require('mongoose')

const priceSchema = new mongoose.Schema({
  catalogueId: { type: String, required: true },
  baseCurrency: { type: String, required: true, enum: ['INR'] },
  baseAmount: { type: Number, required: true },
  displayCurrency: { type: String, required: true, enum: ['INR', 'USD', 'GBP', 'EUR'] },
  displayAmount: { type: Number, required: true },
  rate: { type: Number, required: true },
  rateDate: String,
}, { _id: false })

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 24, default: '' },
  destination: { type: String, trim: true, maxlength: 100, default: '' },
  travellingFrom: { type: String, trim: true, maxlength: 100, default: '' },
  tourists: { type: Number, min: 1, max: 100, default: null },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  status: { type: String, enum: ['new', 'contacted', 'quoted', 'converted', 'closed'], default: 'new' },
  adminNote: { type: String, trim: true, maxlength: 1000, default: '' },
  language: { type: String, default: 'en' },
  preferredCurrency: { type: String, enum: ['INR', 'USD', 'GBP', 'EUR'], default: 'INR' },
  priceSnapshot: { type: priceSchema, immutable: true },
}, { timestamps: true })

module.exports = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema)
