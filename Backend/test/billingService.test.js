const test = require('node:test')
const assert = require('node:assert/strict')
const { normalizeBill } = require('../services/billingService')
const { renderInvoicePdf } = require('../services/invoicePdf')
const Invoice = require('../models/Invoice')

function validBill(overrides = {}) {
  return {
    invoiceDate: '2026-12-14',
    customerName: 'A Traveller',
    agentName: 'An Agent',
    totalPersons: 2,
    branchAddress: 'Noida, Uttar Pradesh, India',
    recipient: 'Accounts department',
    customerAddress: 'Client billing address',
    gstNumber: '',
    taxRate: 18,
    items: [{ description: 'Travel package', quantity: 2, unitPrice: 100 }],
    amountReceived: 0,
    ...overrides,
  }
}

test('normalizes required invoice details, calculates GST and amount in words', () => {
  const result = normalizeBill(validBill())

  assert.equal(result.errors, undefined)
  assert.equal(result.value.subtotal, 200)
  assert.equal(result.value.taxAmount, 36)
  assert.equal(result.value.total, 236)
  assert.equal(result.value.balance, 236)
  assert.equal(result.value.status, 'pending')
  assert.equal(result.value.amountInWords, 'Two Hundred Thirty Six Rupees Only')
  assert.equal(result.value.currency, 'INR')
})

test('supports invoices without GST and derives partial and paid status from payment received', () => {
  const unpaid = normalizeBill(validBill({ taxRate: 0 }))
  const partial = normalizeBill(validBill({
    amountReceived: 50,
    paymentDate: '2026-12-14',
    paymentMethod: 'Bank transfer',
  }))
  const paid = normalizeBill(validBill({
    amountReceived: 236,
    paymentDate: '2026-12-14',
    paymentMethod: 'Bank transfer',
    transactionReference: 'TXN-123',
  }))

  assert.equal(unpaid.value.taxAmount, 0)
  assert.equal(unpaid.value.total, 200)
  assert.equal(partial.value.status, 'partially_paid')
  assert.equal(partial.value.balance, 186)
  assert.equal(paid.value.status, 'paid')
  assert.equal(paid.value.balance, 0)
})

test('validates structured billing records with the Mongo invoice model', async () => {
  const bill = normalizeBill(validBill()).value
  const invoice = new Invoice({ ...bill, invoiceNumber: 'RY-2026-000001' })

  await invoice.validate()
  assert.equal(invoice.invoiceNumber, 'RY-2026-000001')
  assert.equal(invoice.billingVersion, 1)
  assert.equal(invoice.total, 236)
})

test('rejects missing billing requirements, invalid GST and overpayment', () => {
  const missing = normalizeBill(validBill({ customerName: '', totalPersons: 0, branchAddress: '' }))
  const invalidGst = normalizeBill(validBill({ gstNumber: 'NOT-A-GSTIN' }))
  const overpaid = normalizeBill(validBill({
    amountReceived: 300,
    paymentDate: '2026-12-14',
    paymentMethod: 'Cash',
  }))

  assert.ok(missing.errors.customerName)
  assert.ok(missing.errors.totalPersons)
  assert.ok(missing.errors.branchAddress)
  assert.ok(invalidGst.errors.gstNumber)
  assert.ok(overpaid.errors.amountReceived)
})

test('renders a branded invoice PDF with the server-side invoice data', async () => {
  const bill = normalizeBill(validBill()).value
  const pdf = await renderInvoicePdf({
    ...bill,
    invoiceNumber: 'RY-2026-000001',
    invoiceDate: new Date('2026-12-14T00:00:00.000Z'),
  })

  assert.equal(pdf.subarray(0, 4).toString(), '%PDF')
  assert.ok(pdf.length > 10000)
})
