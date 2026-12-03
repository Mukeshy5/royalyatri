const mongoose = require('mongoose')
const InvoiceTemplate = require('../models/InvoiceTemplate')
const { normalizeTemplate } = require('../services/invoiceTemplateService')

async function listInvoiceTemplates(_request, response, next) {
  try {
    const templates = await InvoiceTemplate.find().sort({ builtIn: -1, name: 1 }).lean()
    return response.json({ data: templates })
  } catch (error) {
    return next(error)
  }
}

async function createInvoiceTemplate(request, response, next) {
  const normalized = normalizeTemplate(request.body || {})
  if (normalized.errors) return response.status(400).json({ message: 'Please check the template details.', errors: normalized.errors })
  try {
    const template = await InvoiceTemplate.create(normalized.value)
    return response.status(201).json({ data: template })
  } catch (error) {
    return next(error)
  }
}

async function updateInvoiceTemplate(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'This template ID is invalid.' })
  }
  try {
    const template = await InvoiceTemplate.findById(request.params.id)
    if (!template) return response.status(404).json({ message: 'Invoice template not found.' })
    const normalized = normalizeTemplate(request.body || {}, template.toObject())
    if (normalized.errors) {
      return response.status(400).json({ message: 'Please check the template details.', errors: normalized.errors })
    }
    Object.assign(template, normalized.value)
    await template.save()
    return response.json({ data: template })
  } catch (error) {
    return next(error)
  }
}

async function deleteInvoiceTemplate(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'This template ID is invalid.' })
  }
  try {
    const template = await InvoiceTemplate.findById(request.params.id)
    if (!template) return response.status(404).json({ message: 'Invoice template not found.' })
    if (template.builtIn) {
      return response.status(409).json({ message: 'Built-in templates cannot be deleted. Duplicate a template to create a removable copy.' })
    }
    await template.deleteOne()
    return response.json({ message: 'Invoice template deleted.' })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  createInvoiceTemplate,
  deleteInvoiceTemplate,
  listInvoiceTemplates,
  updateInvoiceTemplate,
}
