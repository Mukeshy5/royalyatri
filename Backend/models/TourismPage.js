const mongoose = require('mongoose')
const { Schema } = mongoose

const image = new Schema({
  data: { type: String, required: true },
  alt: { type: String, required: true, maxlength: 180 },
  width: { type: Number, min: 1, max: 1920, required: true },
  height: { type: Number, min: 1, max: 1920, required: true },
}, { _id: false })

const tourismPageSchema = new Schema({
  key: { type: String, unique: true, sparse: true },
  path: { type: String, required: true },
  aliases: { type: [String], default: [] },
  routes: { type: [String], required: true },
  kind: { type: String, required: true, enum: ['destination', 'temple', 'jyotirlinga', 'state', 'season', 'collection', 'article', 'package', 'tour-collection'] },
  title: { type: String, required: true, maxlength: 120 },
  seoTitle: { type: String, maxlength: 130 },
  description: { type: String, required: true, maxlength: 200 },
  breadcrumbLabel: { type: String, maxlength: 80 },
  intro: { type: String, required: true, maxlength: 2500 },
  parentPath: String,
  canonicalPath: String,
  photoPath: String,
  photoKey: String,
  photoContext: Boolean,
  directoryGroup: { type: String, enum: ['india', 'temple', 'jyotirlinga', 'destination'] },
  tourGroup: { type: String, enum: ['popular', 'state', 'pilgrimage', 'style'] },
  catalogueIds: [String],
  requestLabel: { type: String, maxlength: 60 },
  sections: [[String]],
  faqs: [[String]],
  itinerary: [[String]],
  sources: [[String]],
  links: [String],
  packages: [String],
  hero: image,
  gallery: [image],
  published: { type: Boolean, default: false },
  index: { type: Boolean, default: true },
}, { timestamps: true, optimisticConcurrency: true })

tourismPageSchema.index({ routes: 1 }, { unique: true })
module.exports = mongoose.model('TourismPage', tourismPageSchema)
