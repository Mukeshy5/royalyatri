const test = require('node:test')
const assert = require('node:assert/strict')
const { normalizeInvoice } = require('../services/invoiceService')
const { normalizeTemplate } = require('../services/invoiceTemplateService')
const { normalizeBlocks } = require('../services/documentService')
const Invoice = require('../models/Invoice')

function validInvoice(overrides = {}) {
  return {
    customerName: 'A Traveller',
    invoiceDate: '2026-12-03',
    items: [{ description: 'Travel planning', quantity: 2, unitPrice: 100, gstRate: 18 }],
    ...overrides,
  }
}

test('defaults to the Noida office and preserves a supplied company address', () => {
  const address = 'Noida, Uttar Pradesh, India'
  assert.equal(new Invoice().company.address, address)
  assert.equal(normalizeInvoice(validInvoice()).value.company.address, address)
  const custom = validInvoice({ company: { address: 'Custom billing address' } })
  assert.equal(normalizeInvoice(custom).value.company.address, 'Custom billing address')
})

test('calculates discount and GST per invoice line', () => {
  const result = normalizeInvoice(validInvoice({
    items: [
      { description: 'Planning', quantity: 2, unitPrice: 100, discountType: 'percent', discountValue: 10, gstRate: 18 },
      { description: 'Transfer', quantity: 1, unitPrice: 50, discountType: 'amount', discountValue: 5, gstRate: 5 },
    ],
  }))

  assert.equal(result.errors, undefined)
  assert.equal(result.value.subtotal, 250)
  assert.equal(result.value.discountTotal, 25)
  assert.equal(result.value.taxableSubtotal, 225)
  assert.equal(result.value.taxAmount, 34.65)
  assert.equal(result.value.total, 259.65)
})

test('keeps legacy invoice-wide tax rates when line tax is absent', () => {
  const result = normalizeInvoice(validInvoice({
    taxRate: 18,
    items: [{ description: 'Legacy service', quantity: 1, unitPrice: 100 }],
  }))

  assert.equal(result.errors, undefined)
  assert.equal(result.value.items[0].gstRate, 18)
  assert.equal(result.value.taxAmount, 18)
  assert.equal(result.value.total, 118)
})

test('preserves legacy tax fallback after Mongoose hydration', () => {
  const legacy = Invoice.hydrate({
    customerName: 'A Traveller',
    taxRate: 18,
    items: [{ description: 'Legacy service', quantity: 1, unitPrice: 100 }],
  })
  const result = normalizeInvoice(legacy.toObject())

  assert.equal(legacy.items[0].gstRate, undefined)
  assert.equal(result.value.items[0].gstRate, 18)
  assert.equal(result.value.total, 118)
})

test('rejects invalid GSTIN, discounts, unsafe logo formats, and layout bounds', () => {
  const invalid = normalizeInvoice(validInvoice({
    customerGstin: 'not-a-gstin',
    company: { gstin: 'invalid', logoDataUrl: 'data:image/svg+xml;base64,PHN2Zy8+' },
    items: [{ description: 'Service', quantity: 1, unitPrice: 100, discountType: 'percent', discountValue: 101, gstRate: 18 }],
    layout: { margin: 4 },
  }))

  assert.ok(invalid.errors.customerGstin)
  assert.ok(invalid.errors.company)
  assert.ok(invalid.errors.items)
  assert.ok(invalid.errors.margin)
})

test('normalizes and validates persisted templates', () => {
  const result = normalizeTemplate({
    name: 'Modern Blue',
    documentType: 'quotation',
    layout: { fontFamily: 'Georgia', fontSize: 14, margin: 18, accentColor: '#123456' },
    blocks: [{ type: 'text', content: 'Payment terms', style: { bold: true } }],
  })

  assert.equal(result.errors, undefined)
  assert.equal(result.value.documentType, 'quotation')
  assert.equal(result.value.layout.fontFamily, 'Georgia')
  assert.equal(result.value.blocks[0].style.bold, true)
})

test('validates editable table blocks', () => {
  const valid = normalizeBlocks([{ type: 'table', content: '[["Item","Details"],["Hotel","2 nights"]]' }])
  assert.equal(valid.errors.blocks, undefined)
  assert.equal(valid.value[0].type, 'table')
  assert.equal(valid.value[0].width, 70)
  assert.match(normalizeBlocks([{ type: 'table', content: 'not json' }]).errors.blocks, /valid JSON/)
  assert.match(normalizeBlocks([{ type: 'text', content: 'Outside page', x: 120 }]).errors.blocks, /positions must be between/)
  assert.match(normalizeBlocks([{ type: 'text', width: 10 }]).errors.blocks, /width is outside/)
})

test('rejects unknown item discount types', () => {
  const result = normalizeInvoice(validInvoice({
    items: [{ description: 'Service', quantity: 1, unitPrice: 100, discountType: 'unexpected', gstRate: 0 }],
  }))
  assert.match(result.errors.items, /percent or fixed-amount/)
})

test('accepts and persists blank freeform documents without invoice items', async () => {
  const result = normalizeInvoice({
    documentMode: 'freeform',
    documentType: 'other',
    documentTitle: 'Blank page',
    customerName: '',
    items: [],
    blocks: [],
  })

  assert.equal(result.errors, undefined)
  assert.deepEqual(result.value.items, [])
  assert.equal(result.value.total, 0)
  const invoice = new Invoice({ invoiceNumber: 'RY-FREEFORM-1', ...result.value })
  await invoice.validate()
})

test('normalizes and persists blocks on multiple document pages', async () => {
  const result = normalizeInvoice({
    documentMode: 'freeform',
    customerName: '',
    items: [],
    pages: [
      { id: 'page-one', blocks: [{ id: 'first-block', type: 'text', content: 'First page' }] },
      { id: 'page-two', blocks: [{ id: 'second-block', type: 'text', content: 'Second page' }] },
    ],
  })

  assert.equal(result.errors, undefined)
  assert.equal(result.value.pages.length, 2)
  assert.equal(result.value.pages[1].blocks[0].content, 'Second page')
  assert.equal(result.value.blocks[0].content, 'First page')
  const invoice = new Invoice({ invoiceNumber: 'RY-MULTIPAGE-1', ...result.value })
  await invoice.validate()

  const invalid = normalizeInvoice({
    documentMode: 'freeform',
    items: [],
    pages: Array.from({ length: 51 }, () => ({ blocks: [] })),
  })
  assert.match(invalid.errors.pages, /up to 50 pages/)
})
