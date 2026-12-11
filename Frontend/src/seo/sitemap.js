import { canonicalUrl } from './canonical.js'
import { escapeHtml } from './head.js'

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
const urlset = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
const end = '</urlset>\n'
const maxUrls = 50_000
const maxBytes = 52_428_800

export function createSitemaps(pages) {
  const files = new Map()
  let entries = []
  let size = Buffer.byteLength(xml + urlset + end)
  const flush = (name) => {
    files.set(name, xml + urlset + entries.join('') + end)
    entries = []
    size = Buffer.byteLength(xml + urlset + end)
  }

  for (const { canonical, alternates = [] } of pages) {
    const row = '  <url><loc>' + escapeHtml(canonical) + '</loc>' + alternates.map(({ href, language }) =>
      '<xhtml:link rel="alternate" hreflang="' + escapeHtml(language) + '" href="' + escapeHtml(href) + '" />'
    ).join('') + '</url>\n'
    const bytes = Buffer.byteLength(row)
    if (entries.length === maxUrls || size + bytes > maxBytes) flush('sitemap-' + (files.size + 1) + '.xml')
    entries.push(row)
    size += bytes
  }

  if (!files.size) {
    flush('sitemap.xml')
    return files
  }

  if (entries.length) flush('sitemap-' + (files.size + 1) + '.xml')
  const locations = [...files.keys()].map((file) => '  <sitemap><loc>' + escapeHtml(canonicalUrl('/' + file)) + '</loc></sitemap>\n')
  files.set('sitemap.xml', xml + '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    locations.join('') + '</sitemapindex>\n')
  return files
}
