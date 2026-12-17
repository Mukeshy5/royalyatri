const mongoose = require('mongoose')

const money = { type: Number, required: true, min: 0, validate: Number.isSafeInteger }
const paymentSchema = new mongoose.Schema({
  requestId: { type: String, required: true },
  slipNumber: { type: String, required: true },
  amountPaise: { ...money, min: 1 },
  balancePaise: money,
  method: { type: String, required: true, enum: ['Cash', 'UPI', 'Bank transfer', 'Cheque', 'Other'] },
  reference: { type: String, maxlength: 100 },
  recordedBy: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  // Keep reprints independent of changes to the agent's contact details.
  agent: {
    name: { type: String, required: true },
    address: String,
    email: String,
    phone: String,
  },
}, { _id: false })

const entrySchema = new mongoose.Schema({
  kind: { type: String, required: true, enum: ['note', 'pay', 'collect'], immutable: true },
  title: { type: String, required: true, maxlength: 140 },
  body: { type: String, maxlength: 8000 },
  pinned: { type: Boolean, default: false },
  agentId: { type: String, ref: 'Agent', immutable: true },
  dueDate: String,
  amountPaise: { ...money, default: 0, immutable: true },
  balancePaise: { ...money, default: 0 },
  payments: [paymentSchema],
  createdBy: { type: String, required: true },
}, { timestamps: true })

module.exports = mongoose.model('NotebookEntry', entrySchema)
