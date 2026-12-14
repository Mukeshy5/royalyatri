const mongoose = require('mongoose')
const { companyAddress } = require('../config/company')

const invoiceCompanySchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true, maxlength: 100, default: 'Royal Yatri' },
  address: { type: String, trim: true, maxlength: 500, default: companyAddress },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
  phone: { type: String, trim: true, maxlength: 24, default: '' },
  website: { type: String, trim: true, maxlength: 200, default: 'https://royalyatri.com' },
  gstin: { type: String, trim: true, uppercase: true, maxlength: 15, default: '' },
  logoDataUrl: { type: String, maxlength: 1400000, default: '' },
}, { _id: false })

const invoiceItemSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true, maxlength: 160 },
  quantity: { type: Number, required: true, min: 1, max: 1000 },
  unitPrice: { type: Number, required: true, min: 0, max: 99999999 },
  discountType: { type: String, enum: ['percent', 'amount'], default: 'percent' },
  discountValue: { type: Number, min: 0, default: 0 },
  discountAmount: { type: Number, min: 0, default: 0 },
  gstRate: { type: Number, min: 0, max: 100 },
  taxableAmount: { type: Number, min: 0, default: 0 },
  taxAmount: { type: Number, min: 0, default: 0 },
  total: { type: Number, min: 0, default: 0 },
}, { _id: false })

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  documentMode: { type: String, enum: ['invoice', 'freeform'], default: 'invoice' },
  documentType: { type: String, enum: ['invoice', 'quotation', 'receipt', 'proforma', 'other'], default: 'invoice' },
  documentTitle: { type: String, trim: true, maxlength: 80, default: 'Invoice' },
  invoiceDate: { type: Date, default: Date.now },
  templateId: { type: String, default: '' },
  company: { type: invoiceCompanySchema, default: () => ({}) },
  customerName: { type: String, trim: true, maxlength: 100, default: '' },
  email: { type: String, trim: true, maxlength: 254, default: '' },
  phone: { type: String, trim: true, maxlength: 24, default: '' },
  customerAddress: { type: String, trim: true, maxlength: 500, default: '' },
  customerGstin: { type: String, trim: true, uppercase: true, maxlength: 15, default: '' },
  dueDate: { type: Date, default: null },
  status: { type: String, enum: ['draft', 'sent', 'paid', 'overdue'], default: 'draft' },
  items: {
    type: [invoiceItemSchema],
    required: true,
    validate: {
      validator(items) { return this.documentMode === 'freeform' || items.length > 0 },
      message: 'Add at least one invoice item.',
    },
  },
  taxRate: { type: Number, min: 0, max: 100, default: 0 },
  subtotal: { type: Number, required: true },
  discountTotal: { type: Number, default: 0 },
  taxableSubtotal: { type: Number, default: 0 },
  taxAmount: { type: Number, required: true },
  total: { type: Number, required: true },
  notes: { type: String, trim: true, maxlength: 2000, default: '' },
  customFields: { type: [new mongoose.Schema({
    label: { type: String, required: true, trim: true, maxlength: 100 },
    value: { type: String, trim: true, maxlength: 500, default: '' },
  }, { _id: false })], default: [] },
  layout: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  blocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
  pages: { type: [mongoose.Schema.Types.Mixed], default: [] },
  currency: { type: String, default: 'INR' },
}, { timestamps: true })

module.exports = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema)
