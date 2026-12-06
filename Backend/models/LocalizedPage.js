const mongoose = require('mongoose')

const schema = new mongoose.Schema({
  language: { type: String, required: true },
  path: { type: String, required: true },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  imageAlt: { type: String, default: '' },
  focusKeyword: { type: String, default: '' },
  slug: { type: String, default: '' },
  canonicalPath: { type: String, default: '' },
  index: { type: Boolean, default: true },
  published: { type: Boolean, default: false },
  messages: { type: Map, of: String, default: () => ({}) },
}, { timestamps: true })

schema.index({ language: 1, path: 1 }, { unique: true })
module.exports = mongoose.model('LocalizedPage', schema)
