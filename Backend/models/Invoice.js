const mongoose = require('mongoose')

const invoiceItemSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true, maxlength: 160 },
  quantity: { type: Number, required: true, min: 1, max: 1000 },
  unitPrice: { type: Number, required: true, min: 0, max: 99999999 },
}, { _id: false })

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  customerName: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, trim: true, maxlength: 254, default: '' },
  phone: { type: String, trim: true, maxlength: 24, default: '' },
  dueDate: { type: Date, default: null },
  status: { type: String, enum: ['draft', 'sent', 'paid', 'overdue'], default: 'draft' },
  items: { type: [invoiceItemSchema], required: true, validate: [(items) => items.length > 0, 'Add at least one invoice item.'] },
  taxRate: { type: Number, min: 0, max: 100, default: 0 },
  subtotal: { type: Number, required: true },
  taxAmount: { type: Number, required: true },
  total: { type: Number, required: true },
  notes: { type: String, trim: true, maxlength: 1000, default: '' },
  currency: { type: String, default: 'INR' },
}, { timestamps: true })

module.exports = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema)
