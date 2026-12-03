const mongoose = require('mongoose')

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
}, { timestamps: true })

module.exports = mongoose.models.TourPackage || mongoose.model('TourPackage', tourPackageSchema)
