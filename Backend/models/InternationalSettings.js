const mongoose = require('mongoose')

const schema = new mongoose.Schema({
  _id: String,
  defaultLanguage: { type: String, default: 'en' },
  languages: [{
    _id: false,
    code: String,
    name: String,
    flag: String,
    enabled: Boolean,
  }],
  currencies: [String],
  exchangeRefreshHours: { type: Number, default: 12 },
}, { timestamps: true })

module.exports = mongoose.model('InternationalSettings', schema)
