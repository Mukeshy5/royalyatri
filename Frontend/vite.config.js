import { readFile, readdir, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { extname, relative, resolve } from 'node:path'
import { createRequire } from 'node:module'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { canonicalUrl } from './src/seo/canonical.js'
import { renderPageHead } from './src/seo/head.js'
import { createSitemaps } from './src/seo/sitemap.js'
import { getMetadata } from './src/seo/metadata.js'
import { configureHotelDirectory, configureTourismPages, pagePaths } from './src/seo/travelPages.js'
import { configurePublication, getLanguages, getLegacyRedirects, getTranslation, resolvePublicPath } from './src/i18n/publication.js'
import { builtInPublication } from './src/i18n/translations.js'
import { setPrerenderAssets } from './src/assetLibrary.js'

const seoBlock = /(<!-- page-seo:start -->)[\s\S]*?(<!-- page-seo:end -->)/
const rootElement = '<div id="root"></div>'
const apiProxy = { '/api': 'http://localhost:5000' }
const require = createRequire(import.meta.url)

function withPageHead(html, pathname) {
  return html.replace(seoBlock, (_block, start, end) => start + '\n    ' + renderPageHead(pathname) + '\n    ' + end)
}

function registerPageMiddleware(server, previewDirectory) {
  server.middlewares.use(async (request, response, next) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return next()

    const url = new URL(request.url, 'http://localhost')
    const pathname = url.pathname
    const { path, redirect } = resolvePublicPath(pathname)
    if (redirect) {
      response.writeHead(301, { Location: redirect + url.search })
      return response.end()
    }
    if (!previewDirectory) return next()
    if (path !== '/404') {
      request.url = (path === '/' ? '' : path) + '/index.html' + url.search
      return next()
    }
    if (pathname !== '/404.html' && (
      pathname === '/api' || pathname.startsWith('/api/') || pathname.startsWith('/.') ||
      extname(pathname) || (!request.headers.accept?.includes('text/html') && request.headers.accept !== '*/*')
    )) return next()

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

function travelSeo(verification, exportSource, snapshot, tourismAssets) {
  let isClientBuild = false

  function translationScript(path) {
    const messages = Object.fromEntries(Object.entries(snapshot?.translations ?? {}).flatMap(([code, pages]) => {
      const page = pages[path]
      return page?.published && Object.keys(page.messages ?? {}).length ? [[code, page.messages]] : []
    }))
    return Object.keys(messages).length && JSON.stringify({ path, messages }).replaceAll('<', '\\u003c')
  }

  return {
    name: 'royal-yatri-travel-seo',
    configResolved(config) {
      isClientBuild = config.command === 'build' && !config.build.ssr
    },
    async configureServer(server) {
      const source = resolve(server.config.root, 'src')
      const files = await readdir(resolve(source, 'assets'), { recursive: true, withFileTypes: true })
      setPrerenderAssets(Object.fromEntries(files
        .filter((file) => file.isFile() && /\.(avif|jpe?g|png|webp)$/i.test(file.name))
        .map((file) => {
          const path = relative(source, resolve(file.parentPath, file.name)).replaceAll('\\', '/')
          return [path, '/src/' + path]
        })))
      server.middlewares.use((request, response, next) => {
        const path = new URL(request.url, 'http://localhost').pathname
        if (!Object.hasOwn(tourismAssets, path) || !['GET', 'HEAD'].includes(request.method)) return next()
        response.setHeader('Content-Type', 'image/webp')
        return response.end(request.method === 'HEAD' ? undefined : Buffer.from(tourismAssets[path], 'base64'))
      })
      registerPageMiddleware(server)
    },
    configurePreviewServer(server) {
      registerPageMiddleware(server, resolve(server.config.root, server.config.build.outDir))
    },
    transformIndexHtml(html, context) {
      const tags = verification.map(([name, content]) => ({ tag: 'meta', attrs: { name, content } }))
      if (context.server) {
        const { path } = resolvePublicPath(new URL(context.originalUrl ?? context.path, 'http://localhost').pathname)
        const content = translationScript(path)
        if (content) tags.push({ tag: 'script', attrs: { type: 'application/json', id: 'localized-page-copy' }, children: content })
        return { html: withPageHead(html, path), tags }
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
        setPrerenderAssets(assetUrls)
        const { renderSitePage } = await import('./src/seo/prerender.jsx')
        const documentFor = (pathname) => withPageHead(template, pathname)
          .replace('</head>', () => {
            const copy = translationScript(pathname)
            return (copy ? '<script id="localized-page-copy" type="application/json">' + copy + '</script>' : '') + '</head>'
          })
          .replace(rootElement, () => '<div id="root">' + renderSitePage(pathname) + '</div>')

        index.source = documentFor('/')
        const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source })
        if (new Set(pagePaths).size !== pagePaths.length) throw new Error('Public paths must be unique.')
        for (const [path, image] of Object.entries(tourismAssets)) {
          if (!/^\/images\/tourism\/[a-f0-9]{24}\.webp$/.test(path)) throw new Error('Invalid tourism image path: ' + path)
          emit(path.slice(1), Buffer.from(image, 'base64'))
        }
        const languages = getLanguages().filter(({ code }) => code !== 'en')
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
        for (const path of pagePaths) {
          for (const { code } of languages) {
            const translation = getTranslation(code, path)
            if (!translation?.requireCoverage) continue
            const missing = new Set()
            renderSitePage(path, 'en', (message) => {
              if (!translation.messages?.[message]) missing.add(message)
            }, code)
            if (missing.size) throw new Error(path + ' is missing ' + code + ' translations for ' + [...missing].slice(0, 5).join(', '))
          }
          if (path !== '/') emit(path.slice(1) + '/index.html', documentFor(path))
        }
        emit('404.html', documentFor('/404'))
        emit('admin/index.html', withPageHead(template, '/admin'))

        const urls = pagePaths
          .map((pathname) => ({ pathname, ...getMetadata(pathname) }))
          .filter(({ pathname, canonical, robots }) => canonical === canonicalUrl(pathname) && !robots.includes('noindex'))
        for (const [name, xml] of createSitemaps(urls)) emit(name, xml)

        const rules = [...getLegacyRedirects()].map(([from, to]) => from + ' ' + to + ' 301!')
        rules.push('/index.html / 301!')
        rules.push('/ /index.html 200')
        rules.push('/admin /admin/index.html 200')
        for (const path of pagePaths) {
          if (path !== '/') rules.push(path + ' ' + path + '/index.html 200')
        }
        emit('_redirects', rules.join('\n') + '\n')
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['GOOGLE_SITE_VERIFICATION', 'BING_SITE_VERIFICATION', 'INTL_', 'HOTEL_PUBLICATION', 'TOURISM_PUBLICATION'])
  const hotelFile = env.HOTEL_PUBLICATION ? resolve(env.HOTEL_PUBLICATION) : new URL('../Backend/hotelDirectory.json', import.meta.url)
  const hotelFields = ['slug', 'market', 'name', 'description', 'locality', 'city', 'region', 'website',
    'categories', 'amenities', 'classification', 'rating']
  const hotels = JSON.parse(readFileSync(hotelFile, 'utf8')).filter(({ published }) => published !== false)
    .map((hotel) => Object.fromEntries(hotelFields.filter((key) => hotel[key] != null).map((key) => [key, hotel[key]])))
  configureHotelDirectory(hotels)
  const tourism = env.TOURISM_PUBLICATION ? JSON.parse(readFileSync(resolve(env.TOURISM_PUBLICATION), 'utf8'))
    : { pages: require('../Backend/tourism/seed.js') }
  const { assets: tourismAssets = {}, ...tourismManifest } = tourism
  configureTourismPages(tourismManifest)
  const snapshot = env.INTL_PUBLICATION ? JSON.parse(readFileSync(resolve(env.INTL_PUBLICATION), 'utf8')) : null
  configurePublication(snapshot)
  const manifest = snapshot && {
    ...snapshot,
    translations: Object.fromEntries(Object.entries(snapshot.translations ?? {}).map(([language, content]) => [
      language, Object.fromEntries(Object.entries(content).map(([path, entry]) => {
        const { messages, ...metadata } = entry
        return [path, { ...metadata, hasMessages: Boolean(Object.keys(messages ?? {}).length) }]
      })),
    ])),
  }
  const verification = [
    ['google-site-verification', env.GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01', env.BING_SITE_VERIFICATION],
  ].filter(([, value]) => value?.trim())

  return {
    plugins: [react(), tailwindcss(), travelSeo(verification, env.INTL_EXPORT_SOURCE, snapshot, tourismAssets)],
    define: {
      'globalThis.__ROYAL_YATRI_PUBLICATION__': JSON.stringify(manifest),
      'globalThis.__ROYAL_YATRI_HOTELS__': JSON.stringify(hotels),
      'globalThis.__ROYAL_YATRI_TOURISM__': JSON.stringify(tourismManifest),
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
              { name: 'tourism-content', test: /[\\/]src[\\/]seo[\\/]tourismManifest\.js$/ },
              { name: 'travel-content', test: /[\\/]src[\\/]seo[\\/](?:destinationDirectory|destinationItineraries|featuredTourPackages|hotelPages|seoLandingPages|tourPackagePages|travelBlog)\.js$/ },
            ],
          },
        },
      },
    },
  }
})
