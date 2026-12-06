const mongoose = require('mongoose')

const translation = new mongoose.Schema({
  name: String,
  region: String,
  duration: String,
  tag: String,
  summary: String,
}, { _id: false })

const tourPackageSchema = new mongoose.Schema({
  catalogueId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  region: { type: String, required: true },
  duration: { type: String, required: true },
  rating: { type: String, required: true },
  price: { type: Number, required: true },
  tag: { type: String, default: '' },
  summary: { type: String, required: true },
  image: { type: String, required: true },
  translations: { type: Map, of: translation, default: () => ({}) },
}, { timestamps: true })

module.exports = mongoose.models.TourPackage || mongoose.model('TourPackage', tourPackageSchema)
