const crypto = require('node:crypto')
const mongoose = require('mongoose')
const Invoice = require('../models/Invoice')
const { normalizeInvoice } = require('../services/invoiceService')

async function listInvoices(_request, response, next) {
  try {
    const invoices = await Invoice.find().sort({ createdAt: -1 }).lean()
    return response.json({ data: invoices })
  } catch (error) {
    return next(error)
  }
}

async function createInvoice(request, response, next) {
  const normalized = normalizeInvoice(request.body || {})
  if (normalized.errors) return response.status(400).json({ message: 'Please check the invoice details.', errors: normalized.errors })
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const invoiceNumber = `RY-${date}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
  try {
    const invoice = await Invoice.create({ ...normalized.value, invoiceNumber })
    return response.status(201).json({ data: invoice })
  } catch (error) {
    return next(error)
  }
}

async function updateInvoice(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'This invoice ID is invalid.' })
  }
  try {
    const invoice = await Invoice.findById(request.params.id)
    if (!invoice) return response.status(404).json({ message: 'Invoice not found.' })
    const normalized = normalizeInvoice(request.body || {}, invoice.toObject())
    if (normalized.errors) return response.status(400).json({ message: 'Please check the invoice details.', errors: normalized.errors })
    Object.assign(invoice, normalized.value)
    await invoice.save()
    return response.json({ data: invoice })
  } catch (error) {
    return next(error)
  }
}

async function deleteInvoice(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'This invoice ID is invalid.' })
  }
  try {
    const invoice = await Invoice.findByIdAndDelete(request.params.id)
    if (!invoice) return response.status(404).json({ message: 'Invoice not found.' })
    return response.json({ message: 'Invoice deleted.' })
  } catch (error) {
    return next(error)
  }
}

module.exports = { createInvoice, deleteInvoice, listInvoices, updateInvoice }
