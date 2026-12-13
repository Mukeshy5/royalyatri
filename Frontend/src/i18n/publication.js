import { normalizePath, pagePaths, redirects, routeVersion } from '../seo/travelPages.js'
import { builtInPublication } from './translations.js'

export const defaultLanguages = [
  { code: 'en', name: 'English', flag: '🇬🇧', enabled: true },
  { code: 'fr', name: 'Français', flag: '🇫🇷', enabled: true },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', enabled: true },
  { code: 'es', name: 'Español', flag: '🇪🇸', enabled: true },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', enabled: true },
]

const pageCopies = new Map()
const languagePreference = 'royalyatri-language'
const copyElement = typeof document === 'undefined' ? null : document.getElementById('localized-page-copy')
if (copyElement) {
  const { path, messages } = JSON.parse(copyElement.textContent)
  pageCopies.set(path, messages)
}
let publication = mergePublication(globalThis.__ROYAL_YATRI_PUBLICATION__)
let legacyRedirects
let legacyRouteVersion

function mergePublication(snapshot) {
  const source = snapshot ?? {}
  const translations = {}
  for (const code of new Set([...Object.keys(builtInPublication), ...Object.keys(source.translations ?? {})])) {
    const overrides = Object.fromEntries(Object.entries(source.translations?.[code] ?? {}).map(([path, entry]) => {
      return [path, { ...entry, messages: { ...builtInPublication[code]?.[path]?.messages, ...entry.messages } }]
    }))
    translations[code] = { ...builtInPublication[code], ...overrides }
  }
  return { languages: source.languages ?? defaultLanguages, defaultLanguage: source.defaultLanguage ?? 'en', translations }
}

export function configurePublication(snapshot) {
  publication = mergePublication(snapshot)
  legacyRedirects = undefined
}

export function getLanguages() {
  return publication.languages.filter(({ code, enabled }) => enabled && (code === 'en' || getLocalePages(code).length))
}

export function getDefaultLanguage() {
  return getLanguages().some(({ code }) => code === publication.defaultLanguage) ? publication.defaultLanguage : 'en'
}

export function getSavedLanguage() {
  try {
    const saved = window.localStorage.getItem(languagePreference)
    return getLanguages().some(({ code }) => code === saved) ? saved : null
  } catch {
    return null
  }
}

export function saveLanguage(language) {
  try { window.localStorage.setItem(languagePreference, language) } catch { /* Keep the choice for this visit. */ }
}

export function getLocalePages(code) {
  return code === 'en' ? pagePaths : pagePaths.filter((path) => publication.translations[code]?.[path]?.published)
}

export function getTranslation(code, path) {
  const entry = publication.translations[code]?.[path]
  if (!entry?.published) return null
  const copy = pageCopies.get(path)?.[code]
  return copy ? { ...entry, messages: { ...entry.messages, ...copy } } : entry
}

export function needsPageCopy(path) {
  return !pageCopies.has(path) && Object.values(publication.translations)
    .some((pages) => pages[path]?.published && pages[path].hasMessages)
}

export async function loadPageCopy(path, signal) {
  const response = await fetch(path, { signal })
  if (!response.ok) return false
  const html = new DOMParser().parseFromString(await response.text(), 'text/html')
  const copy = JSON.parse(html.getElementById('localized-page-copy')?.textContent ?? 'null')
  if (signal.aborted || copy?.path !== path) return false
  pageCopies.set(path, copy.messages)
  return true
}

export function getLegacyRedirects() {
  if (legacyRedirects && legacyRouteVersion === routeVersion) return legacyRedirects
  const pages = new Set(pagePaths)
  const aliases = Object.entries(redirects).filter(([, target]) => pages.has(target))
  const rules = new Map(aliases)
  const codes = new Set([
    ...defaultLanguages.map(({ code }) => code),
    ...publication.languages.map(({ code }) => code),
    ...Object.keys(publication.translations),
  ])

  for (const code of codes) {
    const prefix = '/' + code
    const previousSlugs = Object.entries(builtInPublication[code] ?? {})
    const currentSlugs = Object.entries(publication.translations[code] ?? {})
    for (const path of pagePaths) {
      rules.set(path === '/' ? prefix : prefix + path, path)
    }
    for (const [alias, target] of aliases) rules.set(prefix + alias, target)
    for (const [path, { slug }] of [...previousSlugs, ...currentSlugs]) {
      if (slug && pages.has(path)) rules.set(prefix + normalizePath(slug), path)
    }
    // A published localized slug took precedence over the language-prefixed English path.
    const publishedPaths = new Map([[prefix, '/']])
    for (const path of pagePaths) {
      const translation = getTranslation(code, path)
      if (path === '/' || (code !== 'en' && !translation)) continue
      const from = prefix + normalizePath(translation?.slug || path)
      const target = publishedPaths.get(from)
      if (target && target !== path) throw new Error('Localized paths must be unique: ' + from)
      publishedPaths.set(from, path)
    }
    for (const [from, to] of publishedPaths) rules.set(from, to)
  }
  legacyRedirects = rules
  legacyRouteVersion = routeVersion
  return rules
}

export function cleanLink(url) {
  if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) return url
  const parts = url.match(/^([^?#]+)(.*)$/)
  const { path } = resolvePublicPath(parts[1])
  return path === '/404' ? url : path + parts[2]
}

export function resolvePublicPath(pathname) {
  const normalized = normalizePath(pathname.replace(/\/index\.html$/, '/'))
  const path = getLegacyRedirects().get(normalized) ?? normalized
  if (path !== '/admin' && !pagePaths.includes(path)) return { path: '/404' }
  return { path, redirect: pathname === path ? undefined : path }
}
