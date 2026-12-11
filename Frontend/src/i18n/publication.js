import { normalizePath, pagePaths, redirects } from '../seo/travelPages.js'
import { builtInPublication } from './translations.js'

export const defaultLanguages = [
  { code: 'en', name: 'English', flag: '🇬🇧', enabled: true },
  { code: 'fr', name: 'Français', flag: '🇫🇷', enabled: true },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', enabled: true },
  { code: 'es', name: 'Español', flag: '🇪🇸', enabled: true },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', enabled: true },
]

const pageMessages = typeof document === 'undefined' ? null :
  JSON.parse(document.getElementById('localized-page-copy')?.textContent ?? 'null')
let publication = mergePublication(globalThis.__ROYAL_YATRI_PUBLICATION__)

function mergePublication(snapshot) {
  const source = snapshot ?? {}
  const translations = {}
  for (const code of new Set([...Object.keys(builtInPublication), ...Object.keys(source.translations ?? {})])) {
    const runtime = pageMessages?.language === code ? pageMessages : null
    const overrides = Object.fromEntries(Object.entries(source.translations?.[code] ?? {}).map(([path, entry]) => {
      const messages = runtime?.path === path ? runtime.messages : entry.messages
      return [path, { ...entry, messages: { ...builtInPublication[code]?.[path]?.messages, ...messages } }]
    }))
    translations[code] = { ...builtInPublication[code], ...overrides }
  }
  return { languages: source.languages ?? defaultLanguages, defaultLanguage: source.defaultLanguage ?? 'en', translations }
}

export function configurePublication(snapshot) {
  publication = mergePublication(snapshot)
}

export function getLanguages() {
  return publication.languages.filter(({ code, enabled }) => enabled && (code === 'en' || getLocalePages(code).length))
}

export function getDefaultLanguage() {
  return getLanguages().some(({ code }) => code === publication.defaultLanguage) ? publication.defaultLanguage : 'en'
}

export function getLocalePages(code) {
  return code === 'en' ? pagePaths : pagePaths.filter((path) => publication.translations[code]?.[path]?.published)
}

export function getTranslation(code, path) {
  const entry = publication.translations[code]?.[path]
  return entry?.published ? entry : null
}

export function localizedPath(language, path) {
  const slug = getTranslation(language, path)?.slug
  if (path === '/') return '/' + language + '/'
  return '/' + language + (slug || path)
}

export function localizedLink(language, url) {
  if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) return url
  const parts = url.match(/^([^?#]+)(.*)$/)
  const path = normalizePath(parts[1])
  const target = redirects[path] ?? path
  if (!pagePaths.includes(target)) return url
  return localizedPath(getTranslation(language, target) ? language : 'en', target) + parts[2]
}

export function resolvePublicPath(pathname) {
  const normalized = normalizePath(pathname)
  if (normalized === '/admin') return { path: '/admin', language: 'en', redirect: pathname !== '/admin' ? '/admin' : undefined }
  if (normalized === '/') {
    const requested = getDefaultLanguage()
    const fallback = getLocalePages(requested).includes('/') ? requested : 'en'
    return { path: '/', language: fallback, redirect: localizedPath(fallback, '/') }
  }
  const [, code, rest = ''] = normalized.match(/^\/([^/]+)(\/.*)?$/) ?? []
  const language = getLanguages().find((entry) => entry.code === code)?.code
  if (language) {
    const suffix = rest || '/'
    const path = getLocalePages(language).find((candidate) => normalizePath(localizedPath(language, candidate)) === normalized)
    if (path) return { path, language, redirect: pathname !== localizedPath(language, path) ? localizedPath(language, path) : undefined }
    const target = redirects[suffix] ?? suffix
    if (pagePaths.includes(target) && (language === 'en' || getTranslation(language, target))) {
      return { path: target, language, redirect: localizedPath(language, target) }
    }
    return { path: '/404', language: 'en' }
  }
  const target = redirects[normalized] ?? normalized
  return pagePaths.includes(target)
    ? { path: target, language: 'en', redirect: localizedPath('en', target) }
    : { path: '/404', language: 'en' }
}

export function publicationRoutes() {
  return getLanguages().flatMap(({ code }) => getLocalePages(code).map((path) => localizedPath(code, path)))
}
