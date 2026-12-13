import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const frontend = fileURLToPath(new URL('../', import.meta.url))
const dist = join(frontend, 'dist')
const output = resolve(frontend, '.vercel', 'output')
const escapeRegex = (path) => path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const redirect = (src, location) => ({ src, caseSensitive: true, status: 301, headers: { Location: location } })
const rules = (await readFile(join(dist, '_redirects'), 'utf8')).trim().split('\n').map((rule) => rule.split(' '))
const routes = [{
  src: '^/.*$',
  headers: {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Strict-Transport-Security': 'max-age=31536000',
  },
  continue: true,
}, {
  src: '^/assets/.*$',
  headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
  continue: true,
}, {
  src: '^/images/tourism/.*$',
  headers: { 'Cache-Control': 'public, max-age=604800' },
  continue: true,
}, {
  src: '^/admin(?:/.*)?$',
  headers: { 'X-Robots-Tag': 'noindex, nofollow' },
  continue: true,
}]
const overrides = {}
const cleanPages = []
const redirectsByTarget = new Map()

for (const [from, to, status] of rules) {
  if (status === '301!') {
    if (from === '/index.html') {
      routes.push(redirect('^/index\\.html$', to))
      continue
    }
    if (!redirectsByTarget.has(to)) redirectsByTarget.set(to, [])
    redirectsByTarget.get(to).push(escapeRegex(from))
  } else if (status === '200') {
    const path = escapeRegex(from)
    if (from === '/') {
      routes.push({ src: '^/$', dest: to })
    } else {
      cleanPages.push(path)
      overrides[to.slice(1)] = { path: from.slice(1), contentType: 'text/html; charset=utf-8' }
    }
  }
}

for (const [target, paths] of redirectsByTarget) {
  for (let offset = 0; offset < paths.length; offset += 35) {
    routes.push(redirect('^(?:' + paths.slice(offset, offset + 35).join('|') + ')(?:/(?:index\\.html)?)?$', target))
  }
}

for (let offset = 0; offset < cleanPages.length; offset += 35) {
  routes.push(redirect('^(' + cleanPages.slice(offset, offset + 35).join('|') + ')/(?:index\\.html)?$', '$1'))
}

const notFound = { dest: '/404.html', status: 404, headers: { 'X-Robots-Tag': 'noindex' } }
routes.push({ src: '^/404\\.html$', ...notFound }, { handle: 'filesystem' }, { src: '^/.*$', ...notFound })

await rm(output, { recursive: true, force: true })
await mkdir(output, { recursive: true })
await cp(dist, join(output, 'static'), {
  recursive: true,
  filter: (source) => ![join(dist, '_headers'), join(dist, '_redirects')].includes(source),
})
await writeFile(join(output, 'config.json'), JSON.stringify({ version: 3, routes, overrides }, null, 2) + '\n')
