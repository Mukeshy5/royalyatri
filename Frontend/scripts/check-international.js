import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { companyAddress, founderName, officeCity, officeState, supportPhoneUrl, supportWhatsAppUrl } from '../src/contactDetails.js'
import { hotelEditorialPages } from '../src/seo/hotelPages.js'
import { siteOrigin as origin } from '../src/seo/canonical.js'
import { createRequire } from 'node:module'
import { loadEnv } from 'vite'

const require = createRequire(import.meta.url)
const { TOURISM_PUBLICATION: publicationPath } = loadEnv('production', process.cwd(), ['TOURISM_PUBLICATION'])
const tourismPublication = publicationPath && JSON.parse(await readFile(publicationPath, 'utf8'))
const tourismPages = tourismPublication?.pages ?? require('../../Backend/tourism/seed.js')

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
  assert.doesNotMatch(xml, /hreflang/)
  const urls = [...xml.matchAll(/<url><loc>([^<]+)<\/loc><\/url>/g)]
  assert(urls.length <= 50_000)
  return urls
})
const sitemap = new Set(entries.map((entry) => entry[1]))
assert.equal(entries.length, sitemap.size)
assert(entries.length > 100)
assert(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
assert.match(redirects, /^\/tours \/india-tour-packages 301!$/m)
assert(sitemap.has(origin + '/'))
const legacyTargets = new Map(redirects.split('\n').filter((line) => line.endsWith('301!'))
  .map((line) => line.split(' ').slice(0, 2)))
for (const [from, target] of [
  ['/en', '/'], ['/fr', '/'], ['/hi', '/'], ['/fr/a-propos', '/about'],
  ['/de/kontakt', '/contact'], ['/es/paquetes-india', '/india-tour-packages'],
  ['/hi/bharat-tour-package', '/india-tour-packages'], ['/en/destinations-in-india', '/destinations-in-india'],
  ['/fr/destinations/sarnath', '/destinations/sarnath'], ['/index.html', '/'],
]) {
  assert.equal(legacyTargets.get(from), target, from)
}
assert.match(await read('404.html'), /noindex, follow/)
const adminHtml = await read('admin/index.html')
assert.match(adminHtml, /<title>Royal Yatri Admin<\/title>/)
assert.match(adminHtml, /name="robots" content="noindex, nofollow"/)
assert.doesNotMatch(adminHtml, /rel="canonical"|property="og:|application\/ld\+json/)

assert.match(await read('travel-guides/buddhist-circuit-india/index.html'), /"@type":"BlogPosting"/)
assert.match(await read('destinations/sarnath/index.html'), /"@type":"TouristDestination"/)

const files = new Set((await readdir(root, { recursive: true })).map((file) => file.replaceAll('\\', '/')))
const homeHtml = await read('index.html')
assert.match(homeHtml, /<link\s+rel="icon"\s+type="image\/webp"\s+href="\/favicon\.webp"/)
assert(files.has('favicon.webp'))
assert(files.has('apple-touch-icon.png'))
assert.match(homeHtml, /<noscript>[\s\S]+?enable JavaScript[\s\S]+?<\/noscript>/)
assert.match(homeHtml, /property="og:image:type" content="image\/webp"/)
assert.match(homeHtml, /property="og:image:width" content="1800"/)
assert.match(homeHtml, /property="og:image:height" content="922"/)
assert(homeHtml.includes('property="og:image:secure_url" content="' + origin + '/images/home/udaipur-lake-pichola.webp"'))
assert.match(homeHtml, /name="twitter:image:alt" content="Udaipur City Palace and Lake Pichola"/)
assert.match(homeHtml, /property="og:image:alt" content="Discover the beauty of Udaipur and Lake Pichola with Royal Yatri"/)
const routePaths = new Set(redirects.split('\n').filter((line) => line.endsWith(' 200')).map((line) => line.split(' ')[0]))
for (const [from, target] of legacyTargets) {
  assert(routePaths.has(target), from + ' redirects to missing ' + target)
  assert(!routePaths.has(from), from + ' is served as a separate page')
}
const titles = new Set()
const descriptions = new Set()
const unescape = (value) => value.replace(/&(?:amp|#x27|#39|quot|lt|gt);/g, (entity) => ({
  '&amp;': '&', '&#x27;': "'", '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>',
})[entity])

for (const url of sitemap) {
  const pathname = new URL(url).pathname
  assert(routePaths.has(pathname), url)
  const html = await read(join(pathname.slice(1), 'index.html').replaceAll('\\', '/'))
  assert(html.includes('<html lang="en"'), url)
  assert.doesNotMatch(html, /hreflang=|og:locale:alternate/, url)
  assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map((match) => match[1]), [url], url)
  assert.equal([...html.matchAll(/<title>/g)].length, 1, url)
  assert.equal([...html.matchAll(/name="description"/g)].length, 1, url)
  assert.equal([...html.matchAll(/name="robots"/g)].length, 1, url)
  assert.equal([...html.matchAll(/type="application\/ld\+json"/g)].length, 1, url)
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, url)
  assert.match(html, /<a [^>]*\bheader-booking\b[^>]*href="#enquiry"[^>]*>Plan Your Trip<\/a>/, url)
  assert.equal([...html.matchAll(/id="enquiry"/g)].length, 1, url)
  assert.equal([...html.matchAll(/<form [^>]*aria-labelledby="enquiry-heading"/g)].length, 1, url)
  assert(html.includes('href="' + supportPhoneUrl + '"'), url)
  assert(html.includes('href="' + supportWhatsAppUrl + '"'), url)
  assert(html.includes('<address>' + companyAddress + '</address>'), url)
  assert(html.includes('href="/about#founder">' + founderName + '</a>'), url)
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
  for (const field of ['property="og:image"', 'property="og:image:secure_url"', 'name="twitter:image"']) {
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
    if (link.protocol === 'tel:') assert.equal(link.href, supportPhoneUrl, url)
    if (link.hostname === 'wa.me') assert.equal(link.origin + link.pathname, supportWhatsAppUrl, url)
    if (link.origin !== origin) continue
    assert(routePaths.has(link.pathname) || files.has(decodeURIComponent(link.pathname.slice(1))),
      url + ' links to missing ' + href)
    if (link.hash && link.pathname === pathname) {
      assert(html.includes('id="' + decodeURIComponent(link.hash.slice(1)) + '"'), url + ' links to missing ' + href)
    }
  }
  const json = html.match(/type="application\/ld\+json">([^<]+)<\/script>/)?.[1]
  assert(json, url + ' is missing structured data')
  const schema = JSON.parse(json)
  assert.equal(schema['@context'], 'https://schema.org', url)
  const agency = schema['@graph'].find((entity) => entity['@id'] === origin + '/#organization')
  assert.equal(agency.founder['@type'], 'Person', url)
  assert.equal(agency.founder.name, founderName, url)
  assert.equal(agency.founder['@id'], origin + '/about#founder', url)
  assert.deepEqual(agency.address, {
    '@type': 'PostalAddress', addressLocality: officeCity, addressRegion: officeState, addressCountry: 'IN',
  }, url)
  assert(schema['@graph'].some(({ '@id': id, url: pageUrl }) => id === url + '#webpage' && pageUrl === url), url)
}

console.log('Verified ' + entries.length + ' clean sitemap URLs, ' + legacyTargets.size + ' redirects, page metadata, links and schema.')

const faq = await read('faq/index.html')
const faqSchema = JSON.parse(faq.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])
assert(!faqSchema['@graph'].some(({ '@type': type }) => type === 'FAQPage'))
assert.match(faq, /<summary>/)

if (!tourismPublication) {
  const required = { collection: 14, package: 1, destination: 26, temple: 10, jyotirlinga: 12, state: 31, season: 15,
    article: 14, 'tour-collection': 40 }
  for (const [kind, count] of Object.entries(required)) assert.equal(tourismPages.filter((page) => page.kind === kind).length, count, kind)
}
for (const { path, title, kind, faqs = [], aliases = [], index: allowIndex, canonicalPath } of tourismPages) {
  const canonical = legacyTargets.get(canonicalPath) ?? canonicalPath ?? path
  const indexable = canonical === path && allowIndex !== false
  assert.equal(sitemap.has(origin + path), indexable, path)
  const html = await read(path.slice(1) + '/index.html')
  assert(unescape(html).includes('<h1>' + title + '</h1>'), path + ' is missing its H1')
  assert(html.includes('rel="canonical" href="' + origin + canonical + '"'), path)
  if (allowIndex === false) assert.match(html, /name="robots" content="noindex, follow"/, path)
  assert.match(html, /https:\/\/wa.me\//, path)
  assert.doesNotMatch(html, /"@type":"FAQPage"/, path)
  for (const [question] of faqs) assert(unescape(html).includes(question), path + ' is missing an FAQ')
  if (indexable) {
    assert.match(html, /BreadcrumbList/, path)
    if (kind === 'article') assert.match(html, /"@type":"BlogPosting"/, path)
    if (kind === 'destination' || kind === 'state') assert.match(html, /"@type":"TouristDestination"/, path)
    if (kind === 'temple' || kind === 'jyotirlinga') assert.match(html, /"@type":"TouristAttraction"/, path)
    if (kind === 'package') assert.match(html, /"@type":"TouristTrip"/, path)
  }
  for (const from of aliases) assert.equal(legacyTargets.get(from), path)
}
for (const path of tourismPublication?.hiddenPaths ?? []) assert(!sitemap.has(origin + path) && !legacyTargets.has(path), path)
if (!tourismPublication) {
  const indiaGuide = await read('places-to-visit-in-india/index.html')
  const jyotirlingaGuide = await read('jyotirlinga-in-india/index.html')
  const offerDirectory = await read('india-tour-packages/index.html')
  const keywordTargets = require('../../Backend/tourism/tourKeywordTargets.json')
  assert.equal(Object.keys(keywordTargets).length, 51)
  for (const [path, keywords] of Object.entries(keywordTargets)) {
    assert.equal(new Set(keywords).size, 10, path)
    const canonicalPath = legacyTargets.get(path) ?? path
    assert(sitemap.has(origin + canonicalPath), path + ' resolves to a missing canonical page')
    const html = await read(canonicalPath.slice(1) + '/index.html')
    const visible = html.replace(/<(script|style|nav|header|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&(?:nbsp|amp|quot|#39|#x27|lt|gt);/g, ' ').replace(/\s+/g, ' ').trim()
    const words = visible.split(/\s+/).length
    assert(words >= 800 && words <= 1500, path + ' has ' + words + ' rendered content words')
    assert.match(html, /Frequently asked questions/i, path + ' is missing visible FAQs')
  }
  for (const path of [
    '/india-tour-packages', '/domestic-tour-packages', '/international-tour-packages', '/family-tour-packages',
    '/honeymoon-tour-packages', '/religious-tour-packages', '/pilgrimage-tour-packages', '/buddhist-tour-packages',
    '/luxury-tour-packages', '/group-tour-packages', '/private-india-tours', '/india-holiday-packages',
    '/india-cultural-tours', '/india-heritage-tours', '/india-wildlife-tours',
  ]) {
    const canonicalPath = legacyTargets.get(path) ?? path
    const html = await read(canonicalPath.slice(1) + '/index.html')
    const title = unescape(html.match(/<title>([^<]+)<\/title>/)[1])
    const description = unescape(html.match(/name="description" content="([^"]+)"/)[1])
    assert(title.length >= 50 && title.length <= 60, path + ' title is ' + title.length + ' characters')
    assert(description.length >= 150 && description.length <= 160, path + ' description is ' + description.length + ' characters')
  }
  const catalogueIds = new Set(require('../../Backend/tourCatalogue.json').map(({ id }) => id))
  for (const { path, kind } of tourismPages) {
    if (['state', 'season'].includes(kind)) assert(indiaGuide.includes('href="' + path + '"'), path)
    if (kind === 'jyotirlinga') assert(jyotirlingaGuide.includes('href="' + path + '"'), path)
  }
  for (const { path, catalogueIds: listings } of tourismPages.filter(({ kind }) => kind === 'tour-collection')) {
    assert(offerDirectory.includes('href="' + path + '"'), path)
    const html = await read(path.slice(1) + '/index.html')
    const title = unescape(html.match(/<title>([^<]+)<\/title>/)[1])
    assert(title.length >= 50 && title.length <= 60, path + ' title is ' + title.length + ' characters')
    assert.match(html, /"@type":"CollectionPage"/, path)
    assert.match(html, /class="[^"<>]*travel-masthead-photo[^"<>]*"[\s\S]*?<img[^>]+alt="[^"]+"/, path)
    assert.match(html, /href="\/contact\?destination=/, path)
    assert.match(html, /Compare suggested itineraries/, path)
    assert.equal(html.includes('id="live-tour-rates"'), Boolean(listings?.length), path)
    assert(listings?.every((id) => catalogueIds.has(id)), path)
  }
  for (const [from, to] of [
    ['/domestic-tour-packages', '/india-tour-packages'], ['/international-tour-packages', '/international-tours'],
    ['/family-tour-packages', '/family-tour-packages-india'], ['/religious-tour-packages', '/pilgrimage-tour-packages'],
    ['/buddhist-tour-packages', '/buddhist-tours-in-india'], ['/luxury-tour-packages', '/india-luxury-tours'],
    ['/private-india-tours', '/india-private-tours'], ['/india-wildlife-tours', '/india-wildlife-safari'],
    ['/golden-triangle-tour-india', '/golden-triangle-tour'], ['/honeymoon-packages-india', '/honeymoon-tour-packages'],
    ['/destinations-in-india/kerala/tour-packages', '/kerala-tour-packages'],
    ['/destinations/uttarakhand/kedarnath', '/destinations/kedarnath'],
  ]) {
    assert.equal(legacyTargets.get(from), to, from)
    assert(sitemap.has(origin + to), to)
    assert(!sitemap.has(origin + from), from)
  }
  assert.match(await read('char-dham-yatra/index.html'), /href="https:\/\/registrationandtouristcare.uk.gov.in\//)
}
console.log('Verified content, schema and discovery links for ' + tourismPages.length + ' tourism pages.')

const hotelBookingHtml = await read('hotel-booking-india/index.html')
assert.match(hotelBookingHtml, /Hotel booking enquiry/)
assert.match(hotelBookingHtml, /name="hotelAddress"/)
assert.match(hotelBookingHtml, /name="phone"/)
assert(!hotelBookingHtml.includes('Find a hotel'))
for (const { path } of hotelEditorialPages.filter(({ pageType }) => pageType === 'hotel-directory')) {
  const html = await read(path.slice(1) + '/index.html')
  assert.match(html, /name="hotelAddress"/, path)
  assert(!html.includes('hotel-listings'), path)
  assert(!html.includes('Hotel listings'), path)
  assert(!html.includes('Find a hotel'), path)
}

const editorialPaths = new Set(hotelEditorialPages.map(({ path }) => path))
const hotelEntries = [...sitemap.keys()].filter((url) => {
  const { pathname } = new URL(url)
  return editorialPaths.has(pathname) || pathname.startsWith('/hotels/')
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
  if (pathname.startsWith('/hotels/')) {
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
  assert.equal(legacyTargets.get('/en' + pathname), pathname)
}
for (const { path, links } of hotelEditorialPages) {
  const html = await read(path.slice(1) + '/index.html')
  for (const link of links) {
    const target = legacyTargets.get(link) ?? link
    assert(html.includes('href="' + target + '"'), path + ' links to ' + link)
  }
}
console.log('Verified ' + hotelEntries.length + ' hotel pages, unique titles and descriptions, social tags, breadcrumbs and property schema.')
