const mongoose = require('mongoose')

const schema = new mongoose.Schema({
  _id: String,
  title: String,
  description: String,
  imageAlt: String,
  messages: [String],
})

module.exports = mongoose.model('TranslationSource', schema)
