const imageModules = import.meta.env ? import.meta.glob(['./assets/**/*.{avif,jpg,jpeg,png,webp}', '!./assets/Invoice */**'], {
  eager: true,
  query: '?url',
  import: 'default',
}) : {}

function listAssets(modules) {
  return Object.entries(modules)
    .map(([path, src]) => ({ path: path.replaceAll('\\', '/').replace(/^\.\//, ''), src }))
    .filter(({ path }) => !path.startsWith('assets/Invoice '))
    .sort((left, right) => left.path.localeCompare(right.path))
}

let imageFiles = listAssets(imageModules)
let assetUrls = new Map(imageFiles.map(({ path, src }) => [path, src]))

export function setPrerenderAssets(modules) {
  imageFiles = listAssets(modules)
  assetUrls = new Map(imageFiles.map(({ path, src }) => [path, src]))
}

export function getAssetByPath(path) {
  return assetUrls.get('assets/' + path) ?? ''
}

function imagesInFolder(folder) {
  const prefix = 'assets/' + folder.toLowerCase() + '/'
  return imageFiles.filter(({ path }) => path.toLowerCase().startsWith(prefix))
}

export function getAssetFromFolder(folder, index = 0) {
  return imagesInFolder(folder)[index]?.src ?? ''
}

export function getAssetByFileName(fileName) {
  const target = String(fileName).toLowerCase()
  return imageFiles.find(({ path }) => path.split('/').at(-1).toLowerCase() === target)?.src ?? ''
}

export function getBrandLogoUrl() {
  const logo = getAssetByPath('logo.webp')
  if (!logo) throw new Error('The Royal Yatri brand logo asset is missing.')
  return logo
}

export function getAssetForLabel(label) {
  const words = String(label ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter((word) => word.length > 2)
  if (!words.length) return ''
  const candidates = imageFiles.filter(({ path }) => !path.toLowerCase().includes('/company'))
  const match = candidates
    .map((asset) => {
      const searchablePath = asset.path.toLowerCase().replace(/[^a-z0-9]+/g, ' ')
      const score = words.reduce((total, word) => total + (searchablePath.includes(word) ? word.length + 3 : 0), 0)
      return { ...asset, score }
    })
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score || left.path.localeCompare(right.path))[0]
  return match?.src ?? ''
}
