const test = require('node:test')
const assert = require('node:assert/strict')
const { randomBytes, randomUUID } = require('node:crypto')
const { readFile } = require('node:fs/promises')
const { join } = require('node:path')
const { once } = require('node:events')
const mongoose = require('mongoose')
const connectDatabase = require('../config/database')
const seed = require('../tourism/seed')
const { getTourismPublication, seedTourismPages } = require('../tourism/publication')

test('tourism publishing persists edits, images, alias redirects and indexing controls', {
  skip: !process.env.TOURISM_TEST_MONGO_URI,
}, async (t) => {
  process.env.MONGODB_URI = process.env.TOURISM_TEST_MONGO_URI
  process.env.MONGODB_DATABASE = 'royalyatri_tourism_test_' + randomUUID().slice(0, 8)
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  process.env.ADMIN_EMAIL = 'tourism@example.test'
  process.env.ADMIN_PASSWORD = randomBytes(18).toString('hex')
  process.env.CORS_ORIGIN = 'http://localhost:5173'

  await connectDatabase()
  t.after(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  })
  const server = require('../app').listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const base = 'http://127.0.0.1:' + server.address().port + '/api/admin'
  const endpoint = '/tourism/pages'
  const original = '/destinations/tourism-test-shrine'
  const renamed = '/destinations/renamed-test-shrine'
  const unauthenticated = await fetch(base + endpoint)
  assert.equal(unauthenticated.status, 401)

  const origin = process.env.CORS_ORIGIN
  const login = await fetch(base + '/login', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })
  assert.equal(login.status, 200, await login.clone().text())
  const cookie = login.headers.getSetCookie()[0].split(';')[0]
  const request = (path, method, body) => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', Origin: origin, Cookie: cookie },
    body: body && JSON.stringify(body),
  })
  const list = await request(endpoint)
  assert.equal((await list.json()).data.length, seed.length)

  const page = {
    path: original, title: 'Test Shrine', kind: 'destination', intro: 'An introduction for publication testing.',
    description: 'A unique metadata description for a tourism publication test.',
    sections: [['How to reach', 'Use road transport from the example station.']],
    faqs: [['Is booking required?', 'Check the venue.']], links: ['/char-dham-yatra'],
    packages: ['/tour-packages/char-dham-yatra'], published: false, index: true,
  }
  const reserved = await request(endpoint, 'POST', { ...page, path: '/destinations/agra' })
  assert.equal(reserved.status, 400)
  const created = await request(endpoint, 'POST', page)
  assert.equal(created.status, 201, await created.clone().text())
  const draft = (await created.json()).data
  const editPath = endpoint + '/' + draft._id
  assert((await getTourismPublication()).hiddenPaths.includes(original))

  const webp = await readFile(join(__dirname, '../../Frontend/public/favicon.webp'))
  const published = await request(editPath, 'PUT', { ...draft, path: renamed, published: true, index: false,
    canonicalPath: '/char-dham-yatra', hero: { alt: 'Test asset', data: webp.toString('base64') } })
  assert.equal(published.status, 200, await published.clone().text())
  const saved = (await published.json()).data
  assert.deepEqual(saved.aliases, [original])
  assert.equal((await request(editPath, 'PUT', draft)).status, 409)
  assert.equal((await request(endpoint, 'POST', { ...page, path: original })).status, 409)
  await seedTourismPages()

  const snapshot = await getTourismPublication()
  const result = snapshot.pages.find(({ path }) => path === renamed)
  assert.equal(snapshot.pages.length, seed.length + 1)
  assert.equal(result.index, false)
  assert.equal(result.canonicalPath, '/char-dham-yatra')
  assert.equal(result.hero.alt, 'Test asset')
  assert.equal(snapshot.assets[result.hero.src], webp.toString('base64'))
  assert.equal(result.hero.data, undefined)

  const { configureTourismPages, findTravelPage } = await import('../../Frontend/src/seo/travelPages.js')
  const { resolvePublicPath } = await import('../../Frontend/src/i18n/publication.js')
  configureTourismPages(snapshot)
  assert.equal(resolvePublicPath(original).redirect, renamed)
  assert.equal(findTravelPage(renamed).index, false)

  const unpublished = await request(editPath, 'PUT', { ...saved, published: false })
  assert.equal(unpublished.status, 200)
  configureTourismPages(await getTourismPublication())
  assert.equal(resolvePublicPath(original).path, '/404')
  assert.equal(resolvePublicPath(renamed).path, '/404')
})
