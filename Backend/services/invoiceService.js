function cleanString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizeInvoice(body, current = {}) {
  const source = { ...current, ...body }
  const customerName = cleanString(source.customerName)
  const email = cleanString(source.email).toLowerCase()
  const phone = cleanString(source.phone)
  const notes = cleanString(source.notes)
  const status = source.status || 'draft'
  const taxRate = Number(source.taxRate || 0)
  const items = Array.isArray(source.items) ? source.items.map((item) => ({
    description: cleanString(item?.description),
    quantity: Number(item?.quantity),
    unitPrice: Number(item?.unitPrice),
  })) : []
  const errors = {}

  if (customerName.length < 2 || customerName.length > 100) errors.customerName = 'Enter a customer name up to 100 characters.'
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) errors.email = 'Enter a valid email address up to 254 characters.'
  if (phone.length > 24 || (phone && !/^[+()\d\s.-]{7,24}$/.test(phone))) errors.phone = 'Enter a valid phone number.'
  if (notes.length > 1000) errors.notes = 'Notes must be 1,000 characters or fewer.'
  if (!['draft', 'sent', 'paid', 'overdue'].includes(status)) errors.status = 'Choose a valid invoice status.'
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) errors.taxRate = 'Tax rate must be between 0 and 100.'
  if (!items.length || items.length > 50) errors.items = 'Add between 1 and 50 invoice items.'
  if (items.some((item) => item.description.length < 2 || item.description.length > 160 ||
    !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000 ||
    !Number.isFinite(item.unitPrice) || item.unitPrice < 0 || item.unitPrice > 99999999)) {
    errors.items = 'Each item needs a description, quantity from 1 to 1,000, and a valid price.'
  }

  let dueDate = null
  if (source.dueDate) {
    dueDate = new Date(source.dueDate)
    if (Number.isNaN(dueDate.getTime())) errors.dueDate = 'Enter a valid due date.'
  }
  if (Object.keys(errors).length) return { errors }

  const subtotal = Number(items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toFixed(2))
  const taxAmount = Number((subtotal * taxRate / 100).toFixed(2))
  return {
    value: {
      customerName,
      email,
      phone,
      notes,
      status,
      taxRate,
      items,
      dueDate,
      subtotal,
      taxAmount,
      total: Number((subtotal + taxAmount).toFixed(2)),
      currency: 'INR',
    },
  }
}

module.exports = { normalizeInvoice }
