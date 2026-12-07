import { readFile, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { canonicalUrl } from './src/seo/canonical.js'
import { escapeHtml, renderPageHead } from './src/seo/head.js'
import { getMetadata, getMetadataForUrl } from './src/seo/metadata.js'
import { configureHotelDirectory, findTravelPage, normalizePath, pagePaths, redirects } from './src/seo/travelPages.js'
import { isHotelPage } from './src/seo/hotelPages.js'
import { configurePublication, getTranslation, publicationRoutes, resolvePublicPath } from './src/i18n/publication.js'
import { builtInPublication } from './src/i18n/translations.js'

const seoBlock = /<!-- page-seo:start -->[\s\S]*?<!-- page-seo:end -->/
const languagePrompt = /<!-- language-prompt:start -->[\s\S]*?<!-- language-prompt:end -->/
const rootElement = '<div id="root"></div>'
const apiProxy = { '/api': 'http://localhost:5000' }

function registerPageMiddleware(server, previewDirectory) {
  server.middlewares.use(async (request, response, next) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return next()

    const url = new URL(request.url, 'http://localhost')
    const pathname = normalizePath(url.pathname)
    const route = resolvePublicPath(url.pathname)
    const destination = route.redirect
    if (destination) {
      response.writeHead(301, { Location: destination + url.search })
      return response.end()
    }
    if (!previewDirectory) return next()
    if (route.path !== '/404') {
      request.url = pathname + '/index.html' + url.search
      return next()
    }
    if (
      pathname === '/api' || pathname.startsWith('/api/') || pathname.startsWith('/.') ||
      extname(pathname) || (!request.headers.accept?.includes('text/html') && request.headers.accept !== '*/*')
    ) return next()

    try {
      const page = await readFile(resolve(previewDirectory, '404.html'))
      response.writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex',
      })
      return response.end(request.method === 'HEAD' ? undefined : page)
    } catch (error) {
      return next(error)
    }
  })
}

function travelSeo(verification, exportSource) {
  let isClientBuild = false

  function translationScript(path, language) {
    const messages = getTranslation(language, path)?.messages
    return messages && JSON.stringify({ language, path, messages }).replaceAll('<', '\\u003c')
  }

  return {
    name: 'royal-yatri-travel-seo',
    configResolved(config) {
      isClientBuild = config.command === 'build' && !config.build.ssr
    },
    configureServer(server) {
      registerPageMiddleware(server)
    },
    configurePreviewServer(server) {
      registerPageMiddleware(server, resolve(server.config.root, server.config.build.outDir))
    },
    transformIndexHtml(_html, context) {
      const tags = verification.map(([name, content]) => ({ tag: 'meta', attrs: { name, content } }))
      if (context.server) {
        const { path, language } = resolvePublicPath(new URL(context.originalUrl ?? context.path, 'http://localhost').pathname)
        const content = translationScript(path, language)
        if (content) tags.push({ tag: 'script', attrs: { type: 'application/json', id: 'localized-page-copy' }, children: content })
      }
      return tags
    },
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        if (!isClientBuild) return
        const index = bundle['index.html']
        if (!index || index.type !== 'asset') throw new Error('The Vite build did not emit index.html.')
        const template = index.source.toString()
        if (!seoBlock.test(template) || !template.includes(rootElement)) {
          throw new Error('The SEO template is missing its metadata block or React root.')
        }
        const assetUrls = Object.fromEntries(Object.values(bundle).flatMap((entry) => {
          if (entry.type !== 'asset') return []
          return entry.originalFileNames
            .map((name) => name.replaceAll('\\', '/').match(/(?:^|\/)src\/(assets\/.+)$/)?.[1])
            .filter(Boolean)
            .map((name) => [name, '/' + entry.fileName])
        }))
        const { setPrerenderAssets } = await import('./src/assetLibrary.js')
        setPrerenderAssets(assetUrls)
        const { renderSitePage } = await import('./src/seo/prerender.jsx')
        const documentFor = (pathname, language) => (isHotelPage(findTravelPage(pathname))
          ? template.replace(languagePrompt, '') : template)
          .replace('<html lang="en">', '<html lang="' + language + '">')
          .replace(seoBlock, () => renderPageHead(pathname, language))
          .replace('</head>', () => {
            const copy = translationScript(pathname, language)
            return (copy ? '<script id="localized-page-copy" type="application/json">' + copy + '</script>' : '') + '</head>'
          })
          .replace(rootElement, () => '<div id="root">' + renderSitePage(pathname, language) + '</div>')

        index.source = documentFor('/', 'en')
        const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
        const routes = publicationRoutes()
        if (new Set(routes.map(normalizePath)).size !== routes.length) throw new Error('Localized paths must be unique.')
        const capture = {}
        if (exportSource) {
          for (const path of pagePaths) {
            const messages = new Set()
            renderSitePage(path, 'en', (message) => messages.add(message), 'fr')
              for (const pages of Object.values(builtInPublication)) {
                for (const message of Object.keys(pages[path]?.messages ?? {})) messages.add(message)
              }
            const { title, description, imageAlt } = getMetadata(path)
            capture[path] = { title, description, imageAlt, messages: [...messages].sort() }
          }
          await writeFile(resolve(exportSource), JSON.stringify({ pages: capture, translations: builtInPublication }, null, 2) + '\n')
        }
        for (const url of routes) {
          const { path, language } = resolvePublicPath(url)
          const translation = getTranslation(language, path)
          if (translation?.requireCoverage) {
            const missing = new Set()
            renderSitePage(path, 'en', (message) => {
              if (!translation.messages?.[message]) missing.add(message)
            }, language)
            if (missing.size) throw new Error(url + ' is missing translations for ' + [...missing].slice(0, 5).join(', '))
          }
          emit(normalizePath(url).slice(1) + '/index.html', documentFor(path, language))
        }
        emit('404.html', documentFor('/404', 'en'))
        emit('admin/index.html', template.replace(seoBlock,
          '<title>Royal Yatri Admin</title><meta name="robots" content="noindex, nofollow">'))

        const urls = routes
          .map((pathname) => ({ pathname, ...getMetadataForUrl(pathname) }))
          .filter(({ pathname, canonical, robots }) => canonical === canonicalUrl(pathname) && !robots.includes('noindex'))
          .map(({ canonical, alternates }) => '  <url><loc>' + escapeHtml(canonical) + '</loc>' +
            (alternates ?? []).map(({ href, language }) =>
              '<xhtml:link rel="alternate" hreflang="' + escapeHtml(language) + '" href="' + escapeHtml(href) + '" />').join('') + '</url>')
        emit('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
          urls.join('\n') + '\n</urlset>\n')

        const aliases = [...Object.keys(redirects), ...pagePaths]
        const rules = aliases.map((from) => from + ' ' + resolvePublicPath(from).redirect + ' 301!')
        rules.push('/admin /admin/index.html 200')
        for (const url of routes) {
          const { path, language } = resolvePublicPath(url)
          for (const from of aliases) {
            const oldUrl = '/' + language + from
            if (from !== '/' && (redirects[from] ?? from) === path && oldUrl !== url &&
              !routes.includes(oldUrl)) rules.push(oldUrl + ' ' + url + ' 301!')
          }
          rules.push(url + ' ' + normalizePath(url) + '/index.html 200')
        }
        emit('_redirects', rules.join('\n') + '\n')
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['GOOGLE_SITE_VERIFICATION', 'BING_SITE_VERIFICATION', 'INTL_', 'HOTEL_PUBLICATION'])
  const hotelFile = env.HOTEL_PUBLICATION ? resolve(env.HOTEL_PUBLICATION) : new URL('../Backend/hotelDirectory.json', import.meta.url)
  const hotelFields = ['slug', 'market', 'name', 'description', 'locality', 'city', 'region', 'website',
    'categories', 'amenities', 'classification', 'rating']
  const hotels = JSON.parse(readFileSync(hotelFile, 'utf8')).filter(({ published }) => published !== false)
    .map((hotel) => Object.fromEntries(hotelFields.filter((key) => hotel[key] != null).map((key) => [key, hotel[key]])))
  configureHotelDirectory(hotels)
  const snapshot = env.INTL_PUBLICATION ? JSON.parse(readFileSync(resolve(env.INTL_PUBLICATION), 'utf8')) : null
  configurePublication(snapshot)
  const manifest = snapshot && {
    ...snapshot,
    translations: Object.fromEntries(Object.entries(snapshot.translations ?? {}).map(([language, content]) => [
      language, Object.fromEntries(Object.entries(content).map(([path, entry]) => {
        const metadata = { ...entry }
        delete metadata.messages
        return [path, metadata]
      })),
    ])),
  }
  const verification = [
    ['google-site-verification', env.GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01', env.BING_SITE_VERIFICATION],
  ].filter(([, value]) => value?.trim())

  return {
    plugins: [react(), tailwindcss(), travelSeo(verification, env.INTL_EXPORT_SOURCE)],
    define: {
      'globalThis.__ROYAL_YATRI_PUBLICATION__': JSON.stringify(manifest),
      'globalThis.__ROYAL_YATRI_HOTELS__': JSON.stringify(hotels),
    },
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
    build: {
      assetsInlineLimit: (filePath) => /[\\/]src[\\/]assets[\\/]/.test(filePath) ? false : undefined,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'react-vendor', test: /[\\/]node_modules[\\/](?:react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
              { name: 'motion', test: /[\\/]node_modules[\\/](?:framer-motion|motion-dom|motion-utils)[\\/]/ },
              { name: 'travel-content', test: /[\\/]src[\\/]seo[\\/](?:destinationDirectory|destinationItineraries|featuredTourPackages|hotelPages|seoLandingPages|tourPackagePages|travelBlog)\.js$/ },
            ],
          },
        },
      },
    },
  }
})
