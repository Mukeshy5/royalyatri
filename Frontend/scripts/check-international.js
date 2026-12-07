import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { hotelEditorialPages } from '../src/seo/hotelPages.js'

const root = new URL('../dist/', import.meta.url)
const read = (file) => readFile(new URL(file, root), 'utf8')
const origin = 'https://royalyatri.com'
const index = await read('sitemap.xml')
const redirects = await read('_redirects')
const robots = await read('robots.txt')
const entries = [...index.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)]
const sitemap = new Map(entries.map((entry) => [entry[1], entry[2]]))
assert.equal(entries.length, sitemap.size)
assert(entries.length > 100)
assert(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
assert.match(redirects, /^\/tours \/en\/[^ ]+ 301!$/m)
assert.match(await read('404.html'), /noindex, follow/)
assert.match(await read('admin/index.html'), /noindex, nofollow/)

if (!process.env.INTL_PUBLICATION) {
  for (const language of ['en', 'fr', 'de', 'es', 'hi']) assert(sitemap.has(origin + '/' + language + '/'))
  assert(!sitemap.has(origin + '/fr/destinations/sarnath'))
  assert.match(await read('en/travel-guides/buddhist-circuit-india/index.html'), /"@type":"Article"/)
  assert.match(await read('en/destinations/sarnath/index.html'), /"@type":"TouristDestination"/)
}

for (const [url, alternateTags] of sitemap) {
  const pathname = new URL(url).pathname
  const [language] = pathname.slice(1).split('/')
  const html = await read(join(pathname.slice(1), 'index.html').replaceAll('\\', '/'))
  assert(html.includes('<html lang="' + language + '">'), url)
  assert(html.includes('rel="canonical" href="' + url + '"'), url)
  assert.match(html, /<h1(?:\s|>)/)
  for (const [, code, href] of alternateTags.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)) {
    assert(sitemap.has(href), href)
    assert(html.includes('hreflang="' + code + '" href="' + href + '"'), url)
    assert(sitemap.get(href).includes('hreflang="' + language + '" href="' + url + '"'), href)
  }
  for (const [, json] of html.matchAll(/type="application\/ld\+json">([^<]+)<\/script>/g)) {
    assert.equal(JSON.parse(json)['@context'], 'https://schema.org', url)
  }
}

console.log('Verified ' + entries.length + ' sitemap URLs, localized metadata and reciprocal alternates.')

const hotelBookingHtml = await read('en/hotel-booking-india/index.html')
assert.match(hotelBookingHtml, /Hotel booking enquiry/)
assert.match(hotelBookingHtml, /name="hotelAddress"/)
assert.match(hotelBookingHtml, /name="phone"/)
assert(!hotelBookingHtml.includes('Find a hotel'))
for (const { path } of hotelEditorialPages.filter(({ pageType }) => pageType === 'hotel-directory')) {
  const html = await read('en' + path + '/index.html')
  assert.match(html, /name="hotelAddress"/, path)
  assert(!html.includes('hotel-listings'), path)
  assert(!html.includes('Hotel listings'), path)
  assert(!html.includes('Find a hotel'), path)
}

const editorialPaths = new Set(hotelEditorialPages.map(({ path }) => '/en' + path))
const legacyTargets = new Map(redirects.split('\n').filter((line) => line.endsWith('301!'))
  .map((line) => line.split(' ').slice(0, 2)))
const hotelEntries = [...sitemap.keys()].filter((url) => {
  const { pathname } = new URL(url)
  return editorialPaths.has(pathname) || pathname.startsWith('/en/hotels/')
})
assert(hotelEntries.length >= editorialPaths.size)
const hotelTitles = new Set()
const hotelDescriptions = new Set()

for (const url of hotelEntries) {
  const { pathname } = new URL(url)
  const html = await read(pathname.slice(1) + '/index.html')
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const description = html.match(/name="description" content="([^"]+)"/)?.[1]
  assert(title && !hotelTitles.has(title), url)
  assert(description && !hotelDescriptions.has(description), url)
  hotelTitles.add(title)
  hotelDescriptions.add(description)
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, url)
  assert.match(html, /name="robots" content="index, follow/)
  assert.match(html, /property="og:image:alt" content="[^"]+"/)
  assert.match(html, /name="twitter:card" content="summary_large_image"/)
  assert.match(html, /class="seo-breadcrumbs"/)
  assert.match(html, /<figure class="[^"]*\btravel-masthead-photo\b[^"]*"[^>]*>[\s\S]*?<img[^>]+alt="[^"]+"/, url)
  assert(!html.includes('data-language-pending'), url)
  const { '@graph': graph } = JSON.parse(html.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])
  assert(graph.some((entity) => entity['@type'] === 'BreadcrumbList'), url)
  assert(graph.some((entity) => entity['@type'] === 'WebSite'), url)
  assert(graph.some((entity) => entity['@type'].includes('Organization')), url)
  assert(!graph.some((entity) => ['FAQPage', 'Product', 'Offer'].includes(entity['@type'])), url)
  if (pathname.startsWith('/en/hotels/')) {
    const property = graph.find((entity) => Array.isArray(entity['@type']) && entity['@type'].includes('Hotel'))
    assert(property?.['@type'].includes('LodgingBusiness'), url)
    assert(html.includes('href="' + property.url + '"'), url)
    assert.equal(property.address.addressCountry, 'IN', url)
  } else {
    assert.match(html, /Frequently asked questions/)
  }
}
for (const pathname of editorialPaths) {
  assert(sitemap.has(origin + pathname), pathname)
  assert(redirects.includes(pathname.slice(3) + ' ' + pathname + ' 301!'), pathname)
}
for (const { path, links } of hotelEditorialPages) {
  const html = await read('en' + path + '/index.html')
  for (const link of links) {
    const target = legacyTargets.get(link)
    assert(target && html.includes('href="' + target + '"'), path + ' links to ' + link)
  }
}
console.log('Verified ' + hotelEntries.length + ' hotel pages, unique titles and descriptions, social tags, breadcrumbs and property schema.')
