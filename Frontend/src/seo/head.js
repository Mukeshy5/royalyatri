import { siteName, siteOrigin } from './canonical.js'
import { getMetadata } from './metadata.js'
import { getStructuredData } from './structuredData.js'

const locales = { en: 'en_IN', fr: 'fr_FR', de: 'de_DE', es: 'es_ES', hi: 'hi_IN' }
const imageTypes = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' }

function openGraphLocale(language) {
  const [code, region] = language.split('-')
  return region ? code + '_' + region.toUpperCase() : locales[code]
}

function pageHead(pathname, language = 'en') {
  const metadata = getMetadata(pathname, language)
  const locale = openGraphLocale(language)
  const meta = [
    ...(metadata.description ? [['name', 'description', metadata.description]] : []),
    ['name', 'robots', metadata.robots],
  ]
  if (metadata.canonical) {
    const social = metadata.social ?? {}
    const image = new URL(metadata.image)
    const imageType = image.origin === siteOrigin && imageTypes[image.pathname.split('.').at(-1).toLowerCase()]
    meta.push(
      ['property', 'og:type', metadata.article ? 'article' : 'website'],
      ['property', 'og:site_name', siteName],
      ...(locale ? [['property', 'og:locale', locale]] : []),
      ['property', 'og:title', metadata.title],
      ['property', 'og:description', social.openGraphDescription ?? metadata.description],
      ['property', 'og:url', metadata.canonical],
      ['property', 'og:image', metadata.image],
      ...(image.protocol === 'https:' ? [['property', 'og:image:secure_url', metadata.image]] : []),
      ...(imageType ? [['property', 'og:image:type', imageType]] : []),
      ...(metadata.imageSize ? [
        ['property', 'og:image:width', String(metadata.imageSize.width)],
        ['property', 'og:image:height', String(metadata.imageSize.height)],
      ] : []),
      ['property', 'og:image:alt', social.openGraphImageAlt ?? metadata.imageAlt],
      ['name', 'twitter:card', 'summary_large_image'],
      ['name', 'twitter:title', metadata.title],
      ['name', 'twitter:description', social.twitterDescription ?? metadata.description],
      ['name', 'twitter:image', metadata.image],
      ['name', 'twitter:image:alt', social.twitterImageAlt ?? metadata.imageAlt],
    )
  }
  const tags = meta.map(([attribute, key, value]) => ['meta', { [attribute]: key, content: value }])
  if (metadata.canonical) tags.push(['link', { rel: 'canonical', href: metadata.canonical }])
  const schema = getStructuredData(pathname, metadata, language)
  if (schema) tags.push(['script', { type: 'application/ld+json' }, JSON.stringify(schema).replace(/</g, '\\u003c')])
  return { title: metadata.title, tags }
}

export function applyPageHead(pathname, language = 'en') {
  const { title, tags } = pageHead(pathname, language)
  document.documentElement.lang = language
  document.title = title
  for (const node of document.head.querySelectorAll('[data-page-seo]')) node.remove()
  for (const [tag, attributes, content] of tags) {
    const element = document.createElement(tag)
    element.setAttribute('data-page-seo', '')
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
    if (content) element.textContent = content
    document.head.append(element)
  }
}

export function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}

export function renderPageHead(pathname, language = 'en') {
  const { title, tags } = pageHead(pathname, language)
  return [
    '<title>' + escapeHtml(title) + '</title>',
    ...tags.map(([tag, attributes, content]) => {
      const attributesHtml = Object.entries(attributes)
        .map(([key, value]) => ' ' + key + '="' + escapeHtml(value) + '"')
        .join('')
      return '<' + tag + ' data-page-seo' + attributesHtml + (tag === 'script' ? '>' + content + '</script>' : ' />')
    }),
  ].join('\n    ')
}
