import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const require = createRequire(join(tmpdir(), 'royal-yatri-lighthouse', 'package.json'))
const puppeteer = require('puppeteer-core')
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--disable-background-networking'],
})
const origin = 'http://127.0.0.1:4181'
const page = await browser.newPage()
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
await page.setRequestInterception(true)
page.on('request', (request) => {
  if (request.url().startsWith(origin + '/')) return request.continue()
  return request.respond({ status: 200, contentType: 'application/json', body: '{"data":[]}' })
})

async function choose(code) {
  await page.click('.footer-bottom .preference-button')
  await page.waitForSelector('dialog:modal')
  await page.click('dialog input[value="' + code + '"]')
  await page.click('dialog button[type="submit"]')
  await page.waitForSelector('dialog:modal', { hidden: true })
  assert.equal(await page.evaluate(() => localStorage.getItem('royalyatri-language')), code)
}

async function verifyAbout() {
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Voyagez en Inde avec une traduction publiée.')
  assert.equal(await page.title(), 'Royal Yatri et les voyages sur mesure')
  assert.equal(await page.$eval('html', (node) => node.lang), 'fr')
  assert.equal(await page.$eval('link[rel="canonical"]', (node) => node.href), 'https://www.royalyatri.com/about')
  assert.equal(await page.$eval('meta[name="robots"]', (node) => node.content.startsWith('index, follow')), true)
}

try {
  await page.goto(origin + '/contact?request=Fixture#enquiry', { waitUntil: 'load' })
  await page.waitForSelector('.contact-form')
  await page.type('.contact-form input[name="name"]', 'Unsaved fixture')
  await page.evaluate(() => { window.sameDocument = true })
  await choose('fr')
  assert.equal(page.url(), origin + '/contact?request=Fixture#enquiry')
  assert.equal(await page.evaluate(() => window.sameDocument), true)
  assert.equal(await page.$eval('.contact-form input[name="name"]', (node) => node.value), 'Unsaved fixture')
  assert.equal(await page.$eval('html', (node) => node.lang), 'fr')

  // Exercise a same-document navigation as well as full-page links and reloads.
  await page.evaluate(() => {
    history.pushState(null, '', '/about')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await verifyAbout()
  assert.equal(await page.evaluate(() => window.sameDocument), true)
  await page.reload({ waitUntil: 'load' })
  await verifyAbout()

  await page.goto(origin + '/destinations/jaipur', { waitUntil: 'load' })
  assert.equal(await page.$eval('html', (node) => node.lang), 'en')
  assert.equal(await page.$eval('.footer-bottom .preference-button span[lang]', (node) => node.lang), 'fr')
  assert.equal(await page.evaluate(() => localStorage.getItem('royalyatri-language')), 'fr')

  const link = await fetch(origin + '/fr/a-propos-custom?from=legacy', { redirect: 'manual' })
  assert.equal(link.status, 301)
  assert.equal(link.headers.get('location'), '/about?from=legacy')
  await page.goto(origin + '/fr/a-propos-custom?from=legacy#our-story', { waitUntil: 'load' })
  assert.equal(page.url(), origin + '/about?from=legacy#our-story')
  await verifyAbout()

  await choose('hi')
  assert.equal(page.url(), origin + '/about?from=legacy#our-story')
  assert.equal(await page.$eval('html', (node) => node.lang), 'hi')
  assert.deepEqual(errors, [])
  console.log('Chrome verified language switches, form-state preservation, custom translation loading, refresh persistence, English fallback, and legacy redirects.')
} finally {
  await browser.close()
}
