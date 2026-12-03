const mongoose = require('mongoose')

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
}, { timestamps: true })

module.exports = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema)
