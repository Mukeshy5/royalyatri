import assert from 'node:assert/strict'
import { writeFile, unlink } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const require = createRequire(import.meta.url)
const browserRequire = createRequire(join(tmpdir(), 'royal-yatri-lighthouse', 'package.json'))
const puppeteer = browserRequire('puppeteer-core')
const mongoose = require('../Backend/node_modules/mongoose')
const TourPackage = require('../Backend/models/TourPackage')
const TourismPage = require('../Backend/models/TourismPage')
const Enquiry = require('../Backend/models/Enquiry')
const { getTourismPublication } = require('../Backend/tourism/publication')
const origin = 'http://127.0.0.1:4193'
const snapshotFile = '.offer-browser-publication.local'
const output = 'dist-offers-check.local'

process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017'
process.env.MONGODB_DATABASE = 'royalyatri_offers_browser_' + randomBytes(6).toString('hex')
process.env.JWT_SECRET = randomBytes(32).toString('hex')
process.env.ADMIN_EMAIL = 'offers@example.test'
process.env.ADMIN_PASSWORD = randomBytes(18).toString('hex')
process.env.CORS_ORIGIN = origin

let browser
let backend
let preview
try {
  await require('../Backend/config/database')()
  const snapshot = await getTourismPublication()
  assert.equal(snapshot.pages.filter(({ kind }) => kind === 'tour-collection').length, 40)
  assert.equal(snapshot.pages.find(({ path }) => path === '/varanasi-tour-packages').catalogueIds.length, 0)
  await writeFile(snapshotFile, JSON.stringify(snapshot))

  const build = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', output], {
    env: { ...process.env, VITE_API_BASE_URL: '/api', TOURISM_PUBLICATION: snapshotFile }, stdio: ['ignore', 'ignore', 'inherit'],
  })
  assert.equal((await once(build, 'exit'))[0], 0)
  backend = require('../Backend/app').listen(0, '127.0.0.1')
  await once(backend, 'listening')
  Object.assign(process.env, { TOURISM_PUBLICATION: snapshotFile, VITE_API_BASE_URL: '/api' })
  const { preview: serve } = await import('vite')
  preview = await serve({ build: { outDir: output }, preview: {
    host: '127.0.0.1', port: 4193, strictPort: true, proxy: { '/api': 'http://127.0.0.1:' + backend.address().port },
  } })
  const oldGolden = await fetch(origin + '/golden-triangle-tour-india?ref=test', { redirect: 'manual' })
  assert.equal(oldGolden.status, 301)
  assert.equal(oldGolden.headers.get('location'), '/golden-triangle-tour?ref=test')
  const nested = await fetch(origin + '/destinations/uttarakhand/kedarnath', { redirect: 'manual' })
  assert.equal(nested.status, 301)
  assert.equal(nested.headers.get('location'), '/destinations/kedarnath')
  const seoResponse = await fetch(origin + '/golden-triangle-tour')
  const seo = await seoResponse.text()
  assert.match(seo, /Compare suggested itineraries/)
  assert.match(seo, /<link rel="canonical" href="https:\/\/www.royalyatri.com\/golden-triangle-tour"/)
  assert.match(seo, /Live catalogue rates/)
  assert.doesNotMatch(seo, /₹\s*54,900/)

  browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
    pipe: true, args: ['--disable-background-networking', '--disable-gpu', '--no-first-run'] })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setCacheEnabled(false)
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  const visits = ['/golden-triangle-tour', '/kerala-tour-packages', '/mathura-tour-packages',
    '/ayodhya-tour-packages', '/kedarnath-tour-packages', '/pilgrimage-tour-packages', '/nepal-kathmandu-tour-packages']
  for (const width of [1440, 768, 390]) {
    await page.setViewport({ width, height: 930, isMobile: width === 390, hasTouch: width === 390 })
    for (const path of visits) {
      assert.equal((await page.goto(origin + path, { waitUntil: 'domcontentloaded' })).status(), 200)
      await page.waitForFunction(() => document.querySelector('.travel-masthead-photo img')?.naturalWidth > 0)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), path + ' at ' + width)
      assert.equal(await page.$$eval('main h1', (headings) => headings.length), 1, path)
    }
  }
  console.log('Verified hero rendering, one H1 and layout on 7 pages at desktop, tablet and mobile widths.')
  assert.match(await page.$eval('main', (node) => node.innerText), /Coming soon/)
  await page.goto(origin + '/golden-triangle-tour', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#live-tour-rates .tour-catalogue-price')
  const firstPrice = (await TourPackage.findOne({ catalogueId: 'golden-triangle' }).lean()).price
  const number = (amount) => new Intl.NumberFormat('en-IN').format(amount)
  assert((await page.$eval('#live-tour-rates .tour-catalogue-price', (node) => node.textContent)).includes(number(firstPrice)))
  assert.match(await page.$eval('#live-tour-rates .tour-card a', (link) => link.href), /package=golden-triangle/)
  await TourPackage.updateOne({ catalogueId: 'golden-triangle' }, { $set: { price: firstPrice + 777 } })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForFunction((expected) => document.querySelector('#live-tour-rates .tour-catalogue-price')?.textContent.includes(expected), {}, number(firstPrice + 777))
  console.log('Verified product price reads live from the catalogue and the published HTML keeps it out of static markup.')
  await page.goto(origin + '/varanasi-tour-packages', { waitUntil: 'domcontentloaded' })
  assert.equal(await page.$('#live-tour-rates'), null)
  await Promise.all([page.waitForNavigation(), page.click('.travel-masthead-actions .button-dark')])
  assert.equal(await page.$eval('input[name="destination"]', (node) => node.value), 'Varanasi Tour Packages')
  for (const [name, value] of Object.entries({ name: 'Booking Test', email: 'guest@example.test',
    phone: '919876543210', tourists: '2', from: 'Delhi', message: 'Please quote a two day Varanasi fixture tour.' })) {
    const selector = '[name="' + name + '"]'
    await page.click(selector, { clickCount: 3 })
    await page.type(selector, value)
  }
  const posted = page.waitForResponse((response) => response.url().endsWith('/api/enquiries') && response.status() === 201)
  await page.click('.contact-form button[type="submit"]')
  await posted
  assert(await Enquiry.exists({ email: 'guest@example.test', destination: 'Varanasi Tour Packages' }))
  console.log('Verified quote enquiry saved in MongoDB without a placeholder price.')

  await page.setViewport({ width: 1360, height: 930 })
  await page.goto(origin + '/admin', { waitUntil: 'domcontentloaded' })
  await page.type('input[type="email"]', process.env.ADMIN_EMAIL)
  await page.type('input[type="password"]', process.env.ADMIN_PASSWORD)
  await page.click('button[type="submit"]')
  const clickText = async (title) => {
    const button = await page.waitForFunction((text) => [...document.querySelectorAll('button')].find((node) => node.textContent.trim() === text), {}, title)
    await button.asElement().click()
  }
  await clickText('Tourism SEO')
  await page.type('.tourism-admin input[type="search"]', 'Golden Triangle')
  const match = await page.waitForFunction(() => [...document.querySelectorAll('.tourism-admin-list button')]
    .find((button) => button.querySelector('span')?.textContent === '/golden-triangle-tour'))
  await match.asElement().click()
  await page.waitForFunction(() => [...document.querySelectorAll('.tourism-admin-form textarea')].some(({ value }) => value === 'golden-triangle'))
  await clickText('Save page')
  await page.waitForSelector('.tourism-admin .admin-alert-success')
  assert(await TourismPage.exists({ path: '/golden-triangle-tour', catalogueIds: 'golden-triangle', kind: 'tour-collection' }))
  assert.deepEqual(errors, [])
  console.log('Verified the Tourism SEO editor can save a published tour collection with a live catalogue link.')
} finally {
  await browser?.close()
  if (preview) await new Promise((resolve) => preview.httpServer.close(resolve))
  if (backend?.listening) await new Promise((resolve) => backend.close(resolve))
  await unlink(snapshotFile).catch(() => {})
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  }
}
