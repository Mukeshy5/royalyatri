import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { hotelEditorialPages } from '../src/seo/hotelPages.js'
import { siteOrigin as origin } from '../src/seo/canonical.js'

const root = new URL('../dist/', import.meta.url)
const read = (file) => readFile(new URL(file, root), 'utf8')
const index = await read('sitemap.xml')
const redirects = await read('_redirects')
const robots = await read('robots.txt')
const childSitemaps = [...index.matchAll(/<sitemap><loc>([^<]+)<\/loc><\/sitemap>/g)]
const sitemapDocs = childSitemaps.length
  ? await Promise.all(childSitemaps.map(([, href]) => {
    const url = new URL(href)
    assert.equal(url.origin, origin)
    assert.match(url.pathname, /^\/sitemap-\d+\.xml$/)
    return read(url.pathname.slice(1))
  }))
  : [index]
const entries = sitemapDocs.flatMap((xml) => {
  assert.match(xml, /<urlset\b/)
  assert(Buffer.byteLength(xml) <= 52_428_800)
  const urls = [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)]
  assert(urls.length <= 50_000)
  return urls
})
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
  assert.match(await read('en/travel-guides/buddhist-circuit-india/index.html'), /"@type":"BlogPosting"/)
  assert.match(await read('en/destinations/sarnath/index.html'), /"@type":"TouristDestination"/)
}

const files = new Set((await readdir(root, { recursive: true })).map((file) => file.replaceAll('\\', '/')))
const routePaths = new Set(redirects.split('\n').filter((line) => line.endsWith(' 200')).map((line) => line.split(' ')[0]))
const titles = new Set()
const descriptions = new Set()
const unescape = (value) => value.replace(/&(?:amp|#x27|#39|quot|lt|gt);/g, (entity) => ({
  '&amp;': '&', '&#x27;': "'", '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>',
})[entity])

for (const [url, alternateTags] of sitemap) {
  const pathname = new URL(url).pathname
  const [language] = pathname.slice(1).split('/')
  const html = await read(join(pathname.slice(1), 'index.html').replaceAll('\\', '/'))
  assert(html.includes('<html lang="' + language + '">'), url)
  assert(html.includes('rel="canonical" href="' + url + '"'), url)
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, url)
  assert.match(html, /name="robots" content="index, follow/)
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const description = html.match(/name="description" content="([^"]+)"/)?.[1]
  assert(title && !titles.has(title), 'Missing or duplicate title on ' + url)
  assert(description && !descriptions.has(description), 'Missing or duplicate description on ' + url)
  titles.add(title)
  descriptions.add(description)

  for (const attribute of ['property="og:title"', 'property="og:description"', 'property="og:image:alt"',
    'name="twitter:card"', 'name="twitter:title"', 'name="twitter:description"', 'name="twitter:image:alt"']) {
    assert.match(html, new RegExp(attribute + ' content="[^"]+"'), url)
  }
  for (const field of ['property="og:image"', 'name="twitter:image"']) {
    const source = html.match(new RegExp(field + ' content="([^"]+)"'))?.[1]
    assert(source, url + ' missing ' + field)
    const image = new URL(unescape(source))
    assert.equal(image.protocol, 'https:', url)
    assert(!image.pathname.includes('://'), source)
    if (image.origin === origin) assert(files.has(decodeURIComponent(image.pathname.slice(1))), source)
  }
  assert(!html.includes('data-language-pending'), url)

  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const link = new URL(unescape(href), url)
    if (link.origin !== origin) continue
    assert(routePaths.has(link.pathname) || files.has(decodeURIComponent(link.pathname.slice(1))),
      url + ' links to missing ' + href)
    if (link.hash && link.pathname === pathname) {
      assert(html.includes('id="' + decodeURIComponent(link.hash.slice(1)) + '"'), url + ' links to missing ' + href)
    }
  }
  for (const [, code, href] of alternateTags.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)) {
    assert(sitemap.has(href), href)
    assert(html.includes('hreflang="' + code + '" href="' + href + '"'), url)
    assert(sitemap.get(href).includes('hreflang="' + language + '" href="' + url + '"'), href)
  }
  const json = html.match(/type="application\/ld\+json">([^<]+)<\/script>/)?.[1]
  assert(json, url + ' is missing structured data')
  const schema = JSON.parse(json)
  assert.equal(schema['@context'], 'https://schema.org', url)
  assert(schema['@graph'].some(({ '@id': id, url: pageUrl }) => id === url + '#webpage' && pageUrl === url), url)
}

console.log('Verified ' + entries.length + ' sitemap URLs, unique page metadata, social images, internal links, schema and reciprocal alternates.')

const faq = await read('en/faq/index.html')
const faqSchema = JSON.parse(faq.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])
const questions = faqSchema['@graph'].find(({ '@type': type }) => type === 'FAQPage')?.mainEntity
assert(questions?.length)
for (const question of questions) {
  assert(unescape(faq).includes(question.name))
  assert(unescape(faq).includes(question.acceptedAnswer.text))
}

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
