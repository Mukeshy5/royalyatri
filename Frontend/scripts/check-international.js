import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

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
