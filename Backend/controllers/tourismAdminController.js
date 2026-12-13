const mongoose = require('mongoose')
const TourismPage = require('../models/TourismPage')
const TourPackage = require('../models/TourPackage')
const seeds = require('../tourism/seed')

const pathPattern = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){0,2}$/
const textFields = ['title', 'seoTitle', 'description', 'breadcrumbLabel', 'intro', 'requestLabel']
const maxImageBytes = 250 * 1024
const seededKeys = new Map(seeds.map(({ path, key }) => [path, key]))
const reservedAliases = new Set(seeds.flatMap(({ aliases = [] }) => aliases))
const collectionRoot = '/places-to-visit-in-india'
const prefixes = { destination: '/destinations/', temple: '/temples/', jyotirlinga: '/jyotirlinga/', article: '/travel-guides/', package: '/tour-packages/' }

function invalid(message) {
  throw Object.assign(new Error(message), { status: 400 })
}

function text(value, limit = 2500) {
  if (typeof value !== 'string' || !value.trim() || value.length > limit) invalid('Check required text fields and length limits.')
  return value.trim()
}

function pathValue(value) {
  const result = text(value, 140)
  if (!pathPattern.test(result)) invalid('Use a lowercase internal path with hyphenated words.')
  return result
}

function list(value, read, limit) {
  if (!Array.isArray(value) || value.length > limit) invalid('A content list has too many rows or an invalid format.')
  return value.map(read)
}

function pairs(value, read, limit = 20) {
  return list(value, (row) => {
    if (!Array.isArray(row) || row.length !== 2) invalid('Each row needs a heading or label and a value.')
    return [text(row[0], 180), read(row[1])]
  }, limit)
}

function source(value) {
  const address = text(value, 500)
  let url
  try { url = new URL(address) } catch { invalid('Source links must be valid HTTPS URLs.') }
  if (url.protocol !== 'https:' || url.username || url.password) invalid('Source links must be valid HTTPS URLs.')
  return url.href
}

function webpSize(bytes) {
  if (bytes.length < 30 || bytes.toString('ascii', 0, 4) !== 'RIFF' ||
    bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.readUInt32LE(4) + 8 !== bytes.length) return
  const type = bytes.toString('ascii', 12, 16)
  if (type === 'VP8X' && !(bytes[20] & 2)) return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
  if (type === 'VP8L' && bytes[20] === 0x2f) {
    const size = bytes.readUInt32LE(21)
    return [(size & 16383) + 1, ((size >> 14) & 16383) + 1]
  }
  if (type === 'VP8 ' && bytes.toString('hex', 23, 26) === '9d012a') {
    return [bytes.readUInt16LE(26) & 16383, bytes.readUInt16LE(28) & 16383]
  }
}

function image(value) {
  if (!value || typeof value !== 'object') invalid('Provide a WebP image and descriptive alt text.')
  const { data, alt } = value
  if (typeof data !== 'string' || data.length > Math.ceil(maxImageBytes / 3) * 4 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) invalid('Each WebP image must be at most 250 KB.')
  const bytes = Buffer.from(data, 'base64')
  const dimensions = webpSize(bytes)
  if (bytes.length > maxImageBytes || !dimensions?.every((size) => size > 0 && size <= 1920)) {
    invalid('Upload a still WebP image up to 1920 pixels on either edge and 250 KB.')
  }
  const [width, height] = dimensions
  return { data: bytes.toString('base64'), alt: text(alt, 180), width, height }
}

async function validatePage(body, existing) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) invalid('Submit a tourism page object.')
  const { pagePaths, redirects } = await import('../../Frontend/src/seo/travelPages.js')
  const path = pathValue(body.path)
  const kind = text(body.kind, 20)
  const prefix = prefixes[kind]
  if ((prefix && (!path.startsWith(prefix) || path.slice(prefix.length).includes('/'))) ||
    (!prefix && path.slice(1).includes('/')) || ['/admin', '/api', '/404'].includes(path) ||
    (kind === 'state' && !path.startsWith('/places-to-visit-in-'))) {
    invalid('Use the path format for the selected page type.')
  }
  if ((pagePaths.includes(path) && (!existing || seededKeys.get(path) !== existing.key)) ||
    Object.hasOwn(redirects, path) || reservedAliases.has(path) || path === '/en' || /^\/[a-z]{2}$/.test(path)) {
    invalid('This path is reserved by an existing site route.')
  }
  if (existing?.key === collectionRoot.slice(1) && (path !== collectionRoot || body.published !== true)) {
    invalid('The main India directory must stay published at its existing menu address. You can edit its content and indexing setting.')
  }
  const known = new Set([...pagePaths, ...Object.keys(redirects), ...await TourismPage.distinct('routes'), path])
  const internal = (value) => {
    const result = value === '/' ? value : pathValue(value)
    if (!known.has(result)) invalid('The linked site path does not exist: ' + result)
    return result
  }
  const { siteOrigin } = await import('../../Frontend/src/seo/canonical.js')
  const canonicalPath = body.canonicalPath ? internal(text(body.canonicalPath, 180).replace(siteOrigin + '/', '/')) : undefined
  if (canonicalPath && canonicalPath !== path) {
    const target = await TourismPage.findOne({ routes: canonicalPath }).select('published index canonicalPath path').lean()
    if (target && (!target.published || !target.index || (target.canonicalPath && target.canonicalPath !== target.path))) {
      invalid('Choose a published, indexable canonical target that has its own canonical URL.')
    }
  }
  const published = body.published === true
  const index = body.index !== false
  if (existing && (!published || !index || (canonicalPath && canonicalPath !== path && !existing.routes.includes(canonicalPath))) &&
    await TourismPage.exists({ _id: { $ne: existing._id }, published: true, canonicalPath: { $in: existing.routes } })) {
    invalid('Update the published pages that use this URL as their canonical before withdrawing or changing its canonical status.')
  }
  const seoTitle = body.seoTitle ? text(body.seoTitle, 130) : text(body.title, 120)
  const description = text(body.description, 200)
  const catalogueIds = kind === 'tour-collection' ? [...new Set(list(body.catalogueIds ?? [], (value) => {
    const id = text(value, 100)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) invalid('Use valid live catalogue IDs.')
    return id
  }, 12))] : []
  if (catalogueIds.length && await TourPackage.countDocuments({ catalogueId: { $in: catalogueIds } }) !== catalogueIds.length) {
    invalid('Every live catalogue ID must match an existing tour package.')
  }
  if (published && index && (!canonicalPath || canonicalPath === path)) {
    const duplicate = await TourismPage.exists({
      ...(existing && { _id: { $ne: existing._id } }), published: true, index: true,
      $or: [{ seoTitle }, { seoTitle: { $in: [null, ''] }, title: seoTitle }, { description }],
    }).collation({ locale: 'en', strength: 2 })
    if (duplicate) invalid('Another published tourism page already uses that SEO title or meta description.')
  }
  const fields = {
    path, kind, canonicalPath, published, index,
    parentPath: body.parentPath ? internal(body.parentPath) : undefined,
    photoPath: body.photoPath ? internal(body.photoPath) : undefined,
    photoKey: existing?.photoPath === (body.photoPath || undefined) ? existing?.photoKey : undefined,
    photoContext: Boolean(body.photoContext),
    directoryGroup: body.directoryGroup || undefined,
    tourGroup: kind === 'tour-collection' ? body.tourGroup || 'popular' : undefined,
    catalogueIds,
    links: [...new Set(list(body.links ?? [], internal, 40))].filter((link) => link !== path),
    packages: [...new Set(list(body.packages ?? [], internal, 15))].filter((link) => link !== path),
    sections: pairs(body.sections ?? [], text),
    faqs: pairs(body.faqs ?? [], text),
    itinerary: pairs(body.itinerary ?? [], text),
    sources: pairs(body.sources ?? [], source),
    hero: body.hero ? image(body.hero) : undefined,
    gallery: list(body.gallery ?? [], image, 3),
  }
  for (const field of textFields) fields[field] = body[field] ? text(body[field]) : undefined
  if (fields.parentPath === path) invalid('A page cannot be its own breadcrumb parent.')
  if (published && (!fields.sections.length || (['package', 'tour-collection'].includes(kind) && !fields.itinerary.length))) {
    invalid('Add content sections and, for tour packages, an itinerary before publishing.')
  }
  const aliases = [...new Set([
    ...(existing?.aliases ?? []),
    ...(existing && existing.path !== path ? [existing.path] : []),
  ])].filter((alias) => alias !== path)
  return { ...fields, aliases, routes: [path, ...aliases] }
}

function handle(error, response, next) {
  if (error.status === 400 || error.name === 'ValidationError') {
    return response.status(400).json({ message: error.message })
  }
  if (error.name === 'VersionError' || error.code === 11000) {
    return response.status(409).json({ message: 'That URL is in use or the page changed since you opened it. Reload and try again.' })
  }
  return next(error)
}

async function listPages(_request, response) {
  const data = await TourismPage.find().select('path kind title published index updatedAt').sort({ kind: 1, title: 1 }).lean()
  response.set('Cache-Control', 'no-store').json({ data })
}

async function getPage(request, response) {
  if (!mongoose.isObjectIdOrHexString(request.params.id)) return response.sendStatus(404)
  const data = await TourismPage.findById(request.params.id).lean()
  if (!data) return response.sendStatus(404)
  return response.set('Cache-Control', 'no-store').json({ data })
}

async function savePage(request, response, next) {
  const { id } = request.params
  try {
    const existing = id && mongoose.isObjectIdOrHexString(id) ? await TourismPage.findById(id) : null
    if (id && !existing) return response.sendStatus(404)
    if (existing && request.body?.__v !== existing.__v) {
      return response.status(409).json({ message: 'The page changed since you opened it. Reload the current version before saving.' })
    }
    const fields = await validatePage(request.body, existing)
    const page = existing ?? new TourismPage()
    page.set(fields)
    await page.save()
    return response.status(existing ? 200 : 201).json({ data: page })
  } catch (error) {
    return handle(error, response, next)
  }
}

module.exports = { listPages, getPage, savePage }
