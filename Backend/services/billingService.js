const { cleanString } = require('./documentService')
const { invoiceCompany, paymentAccount } = require('../config/company')
const { invoiceTotals, paise, rupeesInWords } = require('./invoiceMath.mjs')

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function decimal(value, max) {
  return ['number', 'string'].includes(typeof value) && /^\d+(?:\.\d{1,2})?$/.test(String(value)) && Number(value) <= max
}

function whole(value, max) {
  return decimal(value, max) && Number.isInteger(Number(value)) && Number(value) >= 1
}

function normalizeBill(input, current = {}) {
  const errors = {}
  const source = { ...current, ...input }
  const text = (field, max, label, required = false) => {
    const value = cleanString(source[field])
    if (required && !value) errors[field] = label + ' is required.'
    if (value.length > max) errors[field] = label + ' must be at most ' + max + ' characters.'
    return value
  }
  const date = (field) => {
    const value = source[field]
    if (value instanceof Date) return value.toISOString().slice(0, 10)
    // A GET response may be submitted unchanged when editing.
    return typeof value === 'string' ? value.replace(/T00:00:00\.000Z$/, '') : ''
  }
  const invoiceDate = date('invoiceDate')
  if (!validDate(invoiceDate)) errors.invoiceDate = 'Enter a valid invoice date.'
  const customerName = text('customerName', 100, 'Client name', true)
  const agentName = text('agentName', 100, 'Agent name')
  const branchAddress = text('branchAddress', 300, 'Branch address', true)
  const recipient = text('recipient', 160, 'Recipient')
  const customerAddress = text('customerAddress', 500, 'Billing address')
  const gstNumber = text('gstNumber', 15, 'GST number').toUpperCase()
  if (gstNumber && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstNumber)) {
    errors.gstNumber = 'Enter a valid 15-character GST number.'
  }
  if (!whole(source.totalPersons, 99999)) errors.totalPersons = 'Enter a whole number of persons from 1 to 99,999.'
  const taxRate = source.taxRate === '' ? 0 : source.taxRate ?? 0
  if (!decimal(taxRate, 100)) errors.taxRate = 'GST must be between 0 and 100, with up to two decimals.'
  if (!Array.isArray(source.items) || !source.items.length || source.items.length > 100) {
    errors.items = 'Add between 1 and 100 particulars.'
  } else {
    for (const [index, item] of source.items.entries()) {
      const description = cleanString(item?.description)
      if (!description || description.length > 160 || !whole(item.quantity, 1000) ||
          !decimal(item.unitPrice, 99999999) || Number(item.unitPrice) <= 0) {
        errors.items = 'Line ' + (index + 1) + ' needs a description, a whole quantity (1–1000) and a positive INR rate with up to two decimals.'
        break
      }
    }
  }
  const received = source.amountReceived ?? 0
  if (!decimal(received, Number.MAX_SAFE_INTEGER / 100)) errors.amountReceived = 'Enter a valid amount received.'
  if (Object.keys(errors).length) return { errors }

  const totals = invoiceTotals(source.items, taxRate, received)
  const amountReceived = Number(received)
  if (totals.balance < 0) errors.amountReceived = 'Amount received cannot exceed the grand total.'
  const status = amountReceived === 0 ? 'pending' : totals.balance === 0 ? 'paid' : 'partially_paid'
  if (input.status && input.status !== status) errors.status = 'Payment status must match the total amount received.'
  const paymentDate = amountReceived ? date('paymentDate') : null
  if (amountReceived && !validDate(paymentDate)) errors.paymentDate = 'Enter the payment date.'
  const paymentMethod = amountReceived ? text('paymentMethod', 60, 'Payment method', true) : ''
  const transactionReference = amountReceived ? text('transactionReference', 120, 'Transaction reference') : ''
  if (Object.keys(errors).length) return { errors }

  // Allocate rounding differences across lines so line taxes add up to the invoice tax.
  let running = 0
  let allocated = 0
  const items = source.items.map((item) => {
    const quantity = Number(item.quantity)
    const base = quantity * paise(item.unitPrice)
    running += base
    const tax = Math.round(running * paise(taxRate) / 10000) - allocated
    allocated += tax
    return {
      description: item.description.trim(), quantity, unitPrice: Number(item.unitPrice), gstRate: Number(taxRate),
      taxableAmount: base / 100, taxAmount: tax / 100, total: (base + tax) / 100,
    }
  })
  return { value: {
    billingVersion: 1, documentMode: 'invoice', documentType: 'invoice', documentTitle: 'Invoice',
    company: current.company || invoiceCompany, paymentAccount: current.paymentAccount || paymentAccount,
    customerName, agentName, branchAddress, recipient, customerAddress, gstNumber,
    invoiceDate, totalPersons: Number(source.totalPersons), items, currency: 'INR',
    taxRate: Number(taxRate), ...totals, taxableSubtotal: totals.subtotal, amountInWords: rupeesInWords(totals.total),
    amountReceived, status, paymentDate, paymentMethod, transactionReference,
  } }
}

const trackedFields = {
  invoiceDate: 'Invoice date', customerName: 'Client', agentName: 'Agent', totalPersons: 'Persons',
  branchAddress: 'Branch', gstNumber: 'GST number', recipient: 'Recipient', customerAddress: 'Billing address',
  items: 'Particulars', taxRate: 'GST rate', amountReceived: 'Amount received', paymentDate: 'Payment date',
  paymentMethod: 'Method', transactionReference: 'Transaction reference',
}

function recordHistory(invoice, admin, action) {
  const changes = action === 'edited' ? Object.keys(trackedFields).filter((field) => invoice.isModified(field)) : []
  if (changes.some((field) => ['amountReceived', 'paymentDate', 'paymentMethod', 'transactionReference'].includes(field))) {
    action = 'payment'
  }
  const { customerName, total, status, amountReceived, balance, paymentDate, paymentMethod, transactionReference } = invoice
  invoice.history ??= []
  invoice.history.push({
    action, admin: admin.email, changes: changes.map((field) => trackedFields[field]),
    customerName, total, status, amountReceived, balance, paymentDate, paymentMethod, transactionReference,
  })
}

module.exports = { normalizeBill, recordHistory }
