const mongoose = require('mongoose')
const { randomBytes } = require('node:crypto')

const agentSchema = new mongoose.Schema({
  _id: { type: String, default: () => 'AG-' + randomBytes(4).toString('hex').toUpperCase() },
  name: { type: String, required: true, minlength: 2, maxlength: 100 },
  address: { type: String, required: true, maxlength: 350 },
  email: { type: String, required: true, maxlength: 254 },
  phone: { type: String, required: true, maxlength: 24 },
}, { timestamps: true })

agentSchema.index({ email: 1, phone: 1 }, { unique: true })

module.exports = mongoose.model('Agent', agentSchema)
