const crypto = require('node:crypto')
const { companyAddress } = require('../config/company')

const fontFamilies = ['Arial', 'Georgia', 'Inter', 'Times New Roman']
const blockTypes = ['text', 'table', 'image', 'signature', 'stamp', 'field', 'divider']
const alignments = ['left', 'center', 'right', 'justify']
const headerLayouts = ['split', 'centered', 'compact']
const logoPositions = ['left', 'right', 'top']
const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function validImageDataUrl(value) {
  if (typeof value !== 'string' || value.length > 1400000) return false
  const match = value.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/)
  return Boolean(match && Buffer.from(match[2], 'base64').length <= 1024 * 1024)
}

function normalizeCompany(value = {}) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const hasLogoInput = Boolean(source.logoDataUrl)
  const logoDataUrl = typeof source.logoDataUrl === 'string' ? source.logoDataUrl : ''
  const company = {
    name: cleanString(source.name) || 'Royal Yatri',
    address: cleanString(source.address) || companyAddress,
    email: cleanString(source.email).toLowerCase(),
    phone: cleanString(source.phone),
    website: cleanString(source.website) || 'https://royalyatri.com',
    gstin: cleanString(source.gstin).toUpperCase(),
    logoDataUrl,
  }
  const errors = {}
  if (hasLogoInput && !validImageDataUrl(logoDataUrl)) errors.company = 'Company logo must be a PNG, JPEG, or WebP image up to 1 MB.'
  if (company.name.length > 100 || company.address.length > 500 || company.email.length > 254 ||
    company.phone.length > 24 || company.website.length > 200 || company.gstin.length > 15) {
    errors.company = 'Check company name, address, contact, website, and GSTIN lengths.'
  }
  if (company.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(company.email)) errors.company = 'Enter a valid company email address.'
  if (company.phone && !/^[+()\d\s.-]{7,24}$/.test(company.phone)) errors.company = 'Enter a valid company phone number.'
  if (company.gstin && !gstinPattern.test(company.gstin)) errors.company = 'Enter a valid 15-character company GSTIN.'
  try {
    const url = new URL(company.website)
    if (!['http:', 'https:'].includes(url.protocol)) errors.company = 'Company website must use http or https.'
  } catch {
    errors.company = 'Enter a valid company website URL.'
  }
  return { value: company, errors }
}

function normalizeLayout(value = {}) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const fontFamily = fontFamilies.includes(source.fontFamily) ? source.fontFamily : 'Inter'
  const alignment = alignments.includes(source.alignment) ? source.alignment : 'left'
  const headerLayout = headerLayouts.includes(source.headerLayout) ? source.headerLayout : 'split'
  const logoPosition = logoPositions.includes(source.logoPosition) ? source.logoPosition : 'left'
  const accentColor = /^#[\da-f]{6}$/i.test(source.accentColor || '') ? source.accentColor : '#245341'
  const fontSize = Number(source.fontSize ?? 11)
  const lineSpacing = Number(source.lineSpacing ?? 1.4)
  const margin = Number(source.margin ?? 14)
  const logoWidth = Number(source.logoWidth ?? 88)

  return {
    value: { fontFamily, fontSize, lineSpacing, margin, accentColor, alignment, headerLayout, logoPosition, logoWidth },
    errors: {
      ...(Number.isFinite(fontSize) && fontSize >= 8 && fontSize <= 24 ? {} : { fontSize: 'Font size must be from 8 to 24 pt.' }),
      ...(Number.isFinite(lineSpacing) && lineSpacing >= 1 && lineSpacing <= 2.5 ? {} : { lineSpacing: 'Line spacing must be from 1 to 2.5.' }),
      ...(Number.isFinite(margin) && margin >= 8 && margin <= 30 ? {} : { margin: 'Page margins must be from 8 to 30 mm.' }),
      ...(Number.isFinite(logoWidth) && logoWidth >= 32 && logoWidth <= 180 ? {} : { logoWidth: 'Logo width must be from 32 to 180 px.' }),
    },
  }
}

function normalizeBlocks(value = []) {
  if (!Array.isArray(value) || value.length > 100) {
    return { value: [], errors: { blocks: 'A document can contain up to 100 editable sections.' } }
  }
  let totalImageBytes = 0
  const blocks = []
  for (const [index, rawBlock] of value.entries()) {
    const block = rawBlock && typeof rawBlock === 'object' && !Array.isArray(rawBlock) ? rawBlock : {}
    const type = blockTypes.includes(block.type) ? block.type : ''
    const content = cleanString(block.content)
    const label = cleanString(block.label)
    const imageDataUrl = typeof block.imageDataUrl === 'string' ? block.imageDataUrl : ''
    const x = Number(block.x ?? 0)
    const y = Number(block.y ?? 0)
    const width = Number(block.width ?? (['table', 'divider'].includes(type) ? 70 : 260))
    const errors = {}
    if (!type) errors.blocks = 'Choose a supported document section type.'
    if (content.length > 5000 || label.length > 100) errors.blocks = 'Document section text or label is too long.'
    if (!Number.isFinite(x) || x < 0 || x > 100 || !Number.isFinite(y) || y < 0 || y > 100) {
      errors.blocks = 'Document element positions must be between 0 and 100 percent.'
    }
    if (!Number.isFinite(width) || (['table', 'divider'].includes(type)
      ? width < 12 || width > 100 : width < 80 || width > 700)) {
      errors.blocks = 'Document element width is outside its supported range.'
    }
    if (type === 'table') {
      try {
        const rows = JSON.parse(content)
        if (!Array.isArray(rows) || !rows.length || rows.length > 20 ||
          rows.some((row) => !Array.isArray(row) || !row.length || row.length > 10 ||
            row.some((cell) => typeof cell !== 'string' || cell.length > 500))) {
          errors.blocks = 'Tables must contain up to 20 rows and 10 text-only columns.'
        }
      } catch {
        errors.blocks = 'Enter table data as valid JSON rows.'
      }
    }
    if (['image', 'signature', 'stamp'].includes(type)) {
      if (!validImageDataUrl(imageDataUrl)) errors.blocks = 'Document images must be PNG, JPEG, or WebP files up to 1 MB.'
      else totalImageBytes += Buffer.from(imageDataUrl.split(',')[1], 'base64').length
    } else if (imageDataUrl) {
      errors.blocks = 'Only image, signature, and stamp sections can include an image.'
    }
    if (Object.keys(errors).length) return { value: [], errors }
    const style = block.style && typeof block.style === 'object' ? block.style : {}
    blocks.push({
      id: /^[\w-]{1,80}$/.test(block.id || '') ? block.id : crypto.randomBytes(8).toString('hex'),
      type,
      content,
      label,
      imageDataUrl,
      imageWidth: Math.max(12, Math.min(100, Number(block.imageWidth) || 40)),
      x,
      y,
      width,
      style: {
        fontFamily: fontFamilies.includes(style.fontFamily) ? style.fontFamily : 'Inter',
        fontSize: Math.max(8, Math.min(36, Number(style.fontSize) || 12)),
        color: /^#[\da-f]{6}$/i.test(style.color || '') ? style.color : '#24382d',
        alignment: alignments.includes(style.alignment) ? style.alignment : 'left',
        bold: Boolean(style.bold),
        italic: Boolean(style.italic),
        underline: Boolean(style.underline),
        lineSpacing: Math.max(1, Math.min(2.5, Number(style.lineSpacing) || 1.4)),
      },
    })
    if (totalImageBytes > 1024 * 1024) {
      return { value: [], errors: { blocks: 'All uploaded document images together must be 1 MB or smaller.' } }
    }
  }
  return { value: blocks, errors: {} }
}

function normalizePages(value, legacyBlocks = []) {
  const source = value === undefined || (Array.isArray(value) && !value.length && legacyBlocks.length)
    ? [{ blocks: legacyBlocks }] : value
  if (!Array.isArray(source) || source.length > 50) {
    return { value: [], errors: { pages: 'A document can contain up to 50 pages.' } }
  }
  const pages = source.length ? source : [{ blocks: [] }]
  const normalized = []
  let totalBlocks = 0
  let totalImageBytes = 0

  for (const page of pages) {
    const result = normalizeBlocks(page?.blocks)
    if (result.errors.blocks) return { value: [], errors: result.errors }
    totalBlocks += result.value.length
    totalImageBytes += result.value.reduce((sum, block) => sum + (
      block.imageDataUrl ? Buffer.from(block.imageDataUrl.split(',')[1], 'base64').length : 0
    ), 0)
    if (totalBlocks > 500) {
      return { value: [], errors: { pages: 'A document can contain up to 500 elements across all pages.' } }
    }
    normalized.push({
      id: /^[\w-]{1,80}$/.test(page?.id || '') ? page.id : crypto.randomBytes(8).toString('hex'),
      blocks: result.value,
    })
  }

  if (totalImageBytes > 1024 * 1024) {
    return { value: [], errors: { pages: 'All uploaded document images together must be 1 MB or smaller.' } }
  }
  return { value: normalized, errors: {} }
}

function normalizeCustomFields(value = []) {
  if (!Array.isArray(value) || value.length > 30) return { value: [], errors: { customFields: 'Add no more than 30 custom fields.' } }
  const fields = value.map((field) => ({
    label: cleanString(field?.label),
    value: cleanString(field?.value),
  }))
  if (fields.some((field) => !field.label || field.label.length > 100 || field.value.length > 500)) {
    return { value: [], errors: { customFields: 'Each custom field needs a label up to 100 characters and a value up to 500 characters.' } }
  }
  return { value: fields, errors: {} }
}

module.exports = {
  blockTypes,
  cleanString,
  normalizeBlocks,
  normalizeCompany,
  normalizeCustomFields,
  normalizeLayout,
  normalizePages,
}
