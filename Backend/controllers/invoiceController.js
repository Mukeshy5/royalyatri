const crypto = require('node:crypto')
const mongoose = require('mongoose')
const Invoice = require('../models/Invoice')
const { normalizeInvoice } = require('../services/invoiceService')
const { normalizeBill, recordHistory } = require('../services/billingService')
const { renderInvoicePdf } = require('../services/invoicePdf')

async function nextInvoiceNumber() {
  const year = new Intl.DateTimeFormat('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date())
  const counter = await Invoice.db.collection('invoiceCounters').findOneAndUpdate(
    { _id: 'RY-' + year }, { $inc: { sequence: 1 } },
    { upsert: true, returnDocument: 'after', includeResultMetadata: false },
  )
  return counter._id + '-' + String(counter.sequence).padStart(6, '0')
}

async function activeInvoice(request, response) {
  if (!mongoose.isObjectIdOrHexString(request.params.id)) {
    response.status(400).json({ message: 'This invoice ID is invalid.' })
    return null
  }
  const invoice = await Invoice.findOne({ _id: request.params.id, deletedAt: null })
  if (!invoice) response.status(404).json({ message: 'Invoice not found.' })
  return invoice
}

function conflict(response) {
  return response.status(409).json({ message: 'Another admin changed this invoice. Reopen it before saving.' })
}

async function listInvoices(_request, response, next) {
  try {
    const invoices = await Invoice.find({ deletedAt: null }).select('-history').sort({ createdAt: -1 }).lean()
    return response.json({ data: invoices })
  } catch (error) {
    return next(error)
  }
}

async function getInvoice(request, response) {
  const invoice = await activeInvoice(request, response)
  if (invoice) response.json({ data: invoice })
}

async function invoiceHistory(request, response) {
  const page = Math.max(1, Math.min(100000, parseInt(request.query.page, 10) || 1))
  const size = 30
  const [result] = await Invoice.aggregate([
    { $match: { billingVersion: 1 } },
    { $project: { invoiceNumber: 1, history: 1, deletedAt: 1 } },
    { $unwind: { path: '$history', includeArrayIndex: 'revision' } },
    { $sort: { 'history.at': -1, _id: -1, revision: -1 } },
    { $skip: (page - 1) * size },
    { $limit: size + 1 },
    { $group: { _id: null, rows: { $push: '$$ROOT' } } },
  ])
  const rows = result?.rows || []
  response.json({ data: rows.slice(0, size), hasMore: rows.length > size })
}

async function downloadInvoice(request, response) {
  const invoice = await activeInvoice(request, response)
  if (!invoice) return
  if (invoice.documentMode === 'freeform' || invoice.documentType !== 'invoice') {
    return response.status(400).json({ message: 'Use the document editor to export this document.' })
  }
  const pdf = await renderInvoicePdf(invoice.toObject())
  response.attachment(invoice.invoiceNumber + '.pdf').send(pdf)
}

async function createInvoice(request, response, next) {
  const body = request.body || {}
  const bill = (!body.documentMode || body.documentMode === 'invoice') && (!body.documentType || body.documentType === 'invoice')
  const normalized = bill ? normalizeBill(body) : normalizeInvoice(body)
  if (normalized.errors) return response.status(400).json({ message: 'Please check the invoice details.', errors: normalized.errors })
  try {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const invoiceNumber = bill ? await nextInvoiceNumber() : `RY-${date}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
    const invoice = new Invoice({ ...normalized.value, invoiceNumber })
    if (bill) recordHistory(invoice, request.admin, 'created')
    await invoice.save()
    return response.status(201).json({ data: invoice })
  } catch (error) {
    return next(error)
  }
}

async function updateInvoice(request, response, next) {
  try {
    const invoice = await activeInvoice(request, response)
    if (!invoice) return
    const body = request.body || {}
    if (body.__v != null && body.__v !== invoice.__v) return conflict(response)
    const normalized = invoice.billingVersion
      ? normalizeBill(body, invoice.toObject())
      : normalizeInvoice(body, invoice.toObject())
    if (normalized.errors) return response.status(400).json({ message: 'Please check the invoice details.', errors: normalized.errors })
    Object.assign(invoice, normalized.value)
    if (invoice.billingVersion) recordHistory(invoice, request.admin, 'edited')
    await invoice.save()
    return response.json({ data: invoice })
  } catch (error) {
    if (error.name === 'VersionError') return conflict(response)
    return next(error)
  }
}

async function deleteInvoice(request, response, next) {
  try {
    const invoice = await activeInvoice(request, response)
    if (!invoice) return
    if (invoice.billingVersion) {
      if (request.body?.__v != null && request.body.__v !== invoice.__v) return conflict(response)
      invoice.deletedAt = new Date()
      recordHistory(invoice, request.admin, 'deleted')
      await invoice.save()
    } else {
      await invoice.deleteOne()
    }
    return response.json({ message: 'Invoice deleted.' })
  } catch (error) {
    if (error.name === 'VersionError') return conflict(response)
    return next(error)
  }
}

module.exports = { createInvoice, deleteInvoice, getInvoice, listInvoices, updateInvoice, invoiceHistory, downloadInvoice }
