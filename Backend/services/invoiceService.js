const {
  cleanString,
  normalizeCompany,
  normalizeCustomFields,
  normalizeLayout,
  normalizePages,
} = require('./documentService')

const invoiceStatuses = ['draft', 'sent', 'paid', 'overdue']
const documentTypes = ['invoice', 'quotation', 'receipt', 'proforma', 'other']
const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

function parseDate(value, field, errors) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    errors[field] = 'Enter a valid date.'
    return null
  }
  return date
}

function normalizeInvoice(body, current = {}) {
  const source = { ...current, ...body }
  const customerName = cleanString(source.customerName)
  const email = cleanString(source.email).toLowerCase()
  const phone = cleanString(source.phone)
  const customerAddress = cleanString(source.customerAddress)
  const customerGstin = cleanString(source.customerGstin).toUpperCase()
  const notes = cleanString(source.notes)
  const status = source.status || 'draft'
  const documentMode = source.documentMode || 'invoice'
  const taxRate = Number(source.taxRate || 0)
  const documentType = documentTypes.includes(source.documentType) ? source.documentType : 'invoice'
  const documentTitle = cleanString(source.documentTitle) || (documentMode === 'freeform' ? 'Untitled document' : ({
    invoice: 'Invoice',
    quotation: 'Quotation',
    receipt: 'Receipt',
    proforma: 'Proforma invoice',
    other: 'Billing document',
  }[documentType]))
  const companyResult = normalizeCompany(source.company)
  const layoutResult = normalizeLayout(source.layout)
  const pagesResult = normalizePages(source.pages, source.blocks)
  const customFieldsResult = normalizeCustomFields(source.customFields)
  const hasInvalidDiscountType = Array.isArray(source.items) && source.items.some((item) =>
    item?.discountType !== undefined && !['percent', 'amount'].includes(item.discountType))
  const items = documentMode === 'freeform' ? [] : Array.isArray(source.items) ? source.items.map((item) => {
    const description = cleanString(item?.description)
    const quantity = Number(item?.quantity)
    const unitPrice = Number(item?.unitPrice)
    const discountType = ['percent', 'amount'].includes(item?.discountType) ? item.discountType : 'percent'
    const discountValue = Number(item?.discountValue || 0)
    const gstRate = Number(item?.gstRate ?? taxRate)
    const lineSubtotal = quantity * unitPrice
    const discountAmount = discountType === 'percent'
      ? Number((lineSubtotal * discountValue / 100).toFixed(2))
      : Number(discountValue.toFixed(2))
    const taxableAmount = Number(Math.max(0, lineSubtotal - discountAmount).toFixed(2))
    const taxAmount = Number((taxableAmount * gstRate / 100).toFixed(2))
    return {
      description,
      quantity,
      unitPrice,
      discountType,
      discountValue,
      discountAmount,
      gstRate,
      taxableAmount,
      taxAmount,
      total: Number((taxableAmount + taxAmount).toFixed(2)),
    }
  }) : []
  const errors = {
    ...companyResult.errors,
    ...layoutResult.errors,
    ...pagesResult.errors,
    ...customFieldsResult.errors,
  }
  const companyImagePayload = companyResult.value.logoDataUrl.split(',')[1]
  const imageBytes = (companyImagePayload
    ? Buffer.from(companyImagePayload, 'base64').length
    : 0) + pagesResult.value.reduce((pageTotal, page) => pageTotal + page.blocks.reduce((sum, block) => sum + (
    block.imageDataUrl?.split(',')[1] ? Buffer.from(block.imageDataUrl.split(',')[1], 'base64').length : 0
  ), 0), 0)
  if (imageBytes > 1024 * 1024) errors.assets = 'All invoice images, including the logo, together must be 1 MB or smaller.'

  if (customerName.length < 2 || customerName.length > 100) errors.customerName = 'Enter a customer name up to 100 characters.'
  if (documentMode === 'freeform') delete errors.customerName
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) errors.email = 'Enter a valid email address up to 254 characters.'
  if (phone.length > 24 || (phone && !/^[+()\d\s.-]{7,24}$/.test(phone))) errors.phone = 'Enter a valid phone number.'
  if (customerAddress.length > 500) errors.customerAddress = 'Customer address must be 500 characters or fewer.'
  if (customerGstin && !gstinPattern.test(customerGstin)) errors.customerGstin = 'Enter a valid 15-character GSTIN.'
  if (notes.length > 2000) errors.notes = 'Notes must be 2,000 characters or fewer.'
  if (documentTitle.length > 80) errors.documentTitle = 'Document title must be 80 characters or fewer.'
  if (!invoiceStatuses.includes(status)) errors.status = 'Choose a valid invoice status.'
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) errors.taxRate = 'Tax rate must be between 0 and 100.'
  if (documentMode !== 'freeform' && (!items.length || items.length > 500)) errors.items = 'Add between 1 and 500 invoice items.'
  if (hasInvalidDiscountType) errors.items = 'Choose a percent or fixed-amount discount for each item.'
  if (items.some((item) => item.description.length < 2 || item.description.length > 160 ||
    !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000 ||
    !Number.isFinite(item.unitPrice) || item.unitPrice < 0 || item.unitPrice > 99999999 ||
    !Number.isFinite(item.discountValue) || item.discountValue < 0 ||
    !Number.isFinite(item.gstRate) || item.gstRate < 0 || item.gstRate > 100 ||
    (item.discountType === 'percent' && item.discountValue > 100) ||
    (item.discountType === 'amount' && item.discountValue > item.quantity * item.unitPrice))) {
    errors.items = 'Each line needs a name, valid quantity/rate, a valid discount, and a GST rate from 0 to 100%.'
  }
  if (!documentTypes.includes(source.documentType || 'invoice')) errors.documentType = 'Choose a supported billing document type.'
  if (!['invoice', 'freeform'].includes(documentMode)) errors.documentMode = 'Choose a supported document mode.'
  const invoiceDate = parseDate(source.invoiceDate || source.createdAt || new Date(), 'invoiceDate', errors)
  const dueDate = parseDate(source.dueDate, 'dueDate', errors)
  if (Object.keys(errors).length) return { errors }

  const subtotal = Number(items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toFixed(2))
  const discountTotal = Number(items.reduce((sum, item) => sum + item.discountAmount, 0).toFixed(2))
  const taxableSubtotal = Number((subtotal - discountTotal).toFixed(2))
  const taxAmount = Number(items.reduce((sum, item) => sum + item.taxAmount, 0).toFixed(2))

  return {
    value: {
      customerName,
      email,
      phone,
      customerAddress,
      customerGstin,
      documentMode,
      company: companyResult.value,
      documentType,
      documentTitle,
      invoiceDate,
      dueDate,
      status,
      items,
      taxRate,
      subtotal,
      discountTotal,
      taxableSubtotal,
      taxAmount,
      total: Number((taxableSubtotal + taxAmount).toFixed(2)),
      notes,
      customFields: customFieldsResult.value,
      layout: layoutResult.value,
      blocks: pagesResult.value[0]?.blocks || [],
      pages: pagesResult.value,
      templateId: cleanString(source.templateId).slice(0, 100),
      currency: 'INR',
    },
  }
}

module.exports = { normalizeInvoice }
