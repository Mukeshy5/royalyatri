const mongoose = require('mongoose')

const invoiceTemplateSchema = new mongoose.Schema({
  systemKey: { type: String, unique: true, sparse: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 240, default: '' },
  documentType: { type: String, enum: ['invoice', 'quotation', 'receipt', 'proforma', 'other'], default: 'invoice' },
  builtIn: { type: Boolean, default: false },
  company: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  layout: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  blocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
}, { timestamps: true })

module.exports = mongoose.models.InvoiceTemplate || mongoose.model('InvoiceTemplate', invoiceTemplateSchema)
