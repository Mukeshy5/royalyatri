const mongoose = require('mongoose')

const schema = new mongoose.Schema({
  _id: String,
  quotes: { type: Map, of: Number },
  date: String,
  fetchedAt: Date,
}, { versionKey: false })

module.exports = mongoose.model('ExchangeRates', schema)
