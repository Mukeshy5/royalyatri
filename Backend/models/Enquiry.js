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

const hotelStaySchema = new mongoose.Schema({
  hotel: String,
  market: String,
  checkIn: String,
  checkOut: String,
  guests: { type: Number, required: true, min: 1, max: 100 },
  rooms: { type: Number, required: true, min: 1, max: 30 },
}, { _id: false })

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 24, default: '' },
  destination: { type: String, trim: true, maxlength: 100, default: '' },
  hotelAddress: { type: String, trim: true, maxlength: 300, default: '' },
  travellingFrom: { type: String, trim: true, maxlength: 100, default: '' },
  tourists: { type: Number, min: 1, max: 100, default: null },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  status: { type: String, enum: ['new', 'contacted', 'quoted', 'converted', 'closed'], default: 'new' },
  adminNote: { type: String, trim: true, maxlength: 1000, default: '' },
  language: { type: String, default: 'en' },
  preferredCurrency: { type: String, enum: ['INR', 'USD', 'GBP', 'EUR'], default: 'INR' },
  priceSnapshot: { type: priceSchema, immutable: true },
  hotelStay: { type: hotelStaySchema, immutable: true },
  hotelRequestKey: { type: String, select: false, immutable: true },
}, { timestamps: true })

enquirySchema.index({ hotelRequestKey: 1 }, { unique: true, sparse: true })

module.exports = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema)
