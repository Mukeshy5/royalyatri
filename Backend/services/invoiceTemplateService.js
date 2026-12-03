const {
  cleanString,
  normalizeBlocks,
  normalizeCompany,
  normalizeLayout,
} = require('./documentService')

const documentTypes = ['invoice', 'quotation', 'receipt', 'proforma', 'other']

function normalizeTemplate(body, current = {}) {
  const source = { ...current, ...body }
  const name = cleanString(source.name)
  const description = cleanString(source.description)
  const companyResult = normalizeCompany(source.company)
  const layoutResult = normalizeLayout(source.layout)
  const blocksResult = normalizeBlocks(source.blocks)
  const errors = {
    ...companyResult.errors,
    ...layoutResult.errors,
    ...blocksResult.errors,
  }
  const documentType = documentTypes.includes(source.documentType) ? source.documentType : 'invoice'

  if (name.length < 2 || name.length > 80) errors.name = 'Template name must be between 2 and 80 characters.'
  if (description.length > 240) errors.description = 'Template description must be 240 characters or fewer.'
  if (!documentTypes.includes(source.documentType || 'invoice')) errors.documentType = 'Choose a supported billing document type.'
  const imageBytes = Buffer.byteLength(companyResult.value.logoDataUrl) +
    blocksResult.value.reduce((sum, block) => sum + Buffer.byteLength(block.imageDataUrl), 0)
  if (imageBytes > 1400000) errors.assets = 'All template image data must be 1 MB or smaller.'
  if (Object.keys(errors).length) return { errors }

  return {
    value: {
      name,
      description,
      documentType,
      company: companyResult.value,
      layout: layoutResult.value,
      blocks: blocksResult.value,
    },
  }
}

module.exports = { normalizeTemplate }
