const imageModules = import.meta.glob('./assets/**/*.{avif,jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const imageFiles = Object.entries(imageModules)
  .map(([path, src]) => ({
    path: path.replaceAll('\\', '/').replace(/^\.\//, ''),
    src,
  }))
  .sort((left, right) => left.path.localeCompare(right.path))

const folderAliases = {
  '/destinations/agra': 'destinations-in-india/uttar-pradesh',
  '/destinations/jaipur': 'destinations-in-india/rajasthan',
  '/destinations/goa': 'destinations-in-india/goa',
  '/destinations/kashmir': 'tour-packages/kashmir',
  '/destinations/kerala': 'destinations-in-india/kerala',
  '/destinations/varanasi': 'tour-packages/varanasi-tour',
  '/destinations-in-india/regions/north-india': 'destinations-in-india/himachal-pradesh',
  '/destinations-in-india/regions/south-india': 'destinations-in-india/kerala',
  '/destinations-in-india/regions/east-india': 'destinations-in-india/sikkim',
  '/destinations-in-india/regions/west-india': 'destinations-in-india/goa',
  '/destinations-in-india/regions/central-india': 'destinations-in-india/madhya-pradesh',
  '/india-travel-packages': 'india/india-tour-package',
  '/india-tour-packages': 'india/india-tour-package',
  '/india-guided-travel': 'india/india-travel-guide',
  '/india-adventure-holidays': 'india/adventure-activities-india',
  '/india-private-driver-tours': 'india/private-tour-in-india',
  '/india-private-tours': 'india/private-tours-in-india',
  '/private-tours-india': 'india/private-tour-in-india',
  '/india-tours-for-foreigners': 'india/private-tours-in-india',
  '/travel-booking-india': 'india/india-travel-booking',
  '/places-to-visit-in-india': 'india/best-places-to-visit-in-india',
  '/adventure-tours-india': 'india/adventure-activities-india',
  '/sightseeing-tours-india': 'india/sightseeing-tour-booking',
  '/luxury-tours-india': 'india/luxury-tours-in-india',
  '/family-tour-packages-india': 'india/family-tour-package-india',
  '/best-tours-in-india': 'india/india-tour-package',
  '/taj-mahal-tour-booking': 'tour-packages/golden-triangle',
  '/india-heritage-tours': 'india/india-cultural-tours',
  '/india-wildlife-safari': 'india/adventure-activities-india',
  '/india-spiritual-tours': 'tour-packages/varanasi-tour',
  '/book-a-tour-in-india': 'india/india-travel-booking',
  '/buddhist-tours-in-india': 'tour-packages/varanasi-tour',
  '/tour-packages/nepal-kathmandu': 'tour-packages/kathmandu-tour',
  '/international-tours/nepal': 'tour-packages/kathmandu-tour',
  '/india': 'india/best-places-to-visit-in-india',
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

export function getPageAssetImages(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/'
  if (path.includes('varanasi')) {
    const varanasiImages = imagesInFolder('tour-packages/varanasi-tour')
    if (varanasiImages.length) return varanasiImages
  }
  const alias = Object.entries(folderAliases)
    .filter(([route]) => path === route || (route !== '/india' && path.startsWith(route + '/')))
    .sort(([left], [right]) => right.length - left.length)[0]?.[1]

  if (alias) {
    const aliasedImages = imagesInFolder(alias)
    if (aliasedImages.length) return aliasedImages
  }

  const folders = [...new Set(imageFiles
    .map(({ path: filePath }) => filePath.split('/').slice(1, -1).join('/')))]
    .filter((folder) => folder && !folder.toLowerCase().startsWith('company'))
    .sort((left, right) => right.length - left.length)

  const matchingFolder = folders.find((folder) => {
    const slug = folder.split('/').at(-1).toLowerCase()
    return slug.length > 3 && path.includes(slug)
  })
  if (matchingFolder) {
    const matches = imagesInFolder(matchingFolder)
    if (matches.length) return matches
  }

  if (path === '/destinations-in-india' || path.startsWith('/destinations-in-india/')) {
    return imageFiles.filter(({ path: filePath }) => filePath.toLowerCase().startsWith('assets/destinations-in-india/'))
  }
  if (path === '/india') return imagesInFolder('india/best-places-to-visit-in-india')
  if (path === '/tour-packages' || path === '/india-tour-packages') {
    return imageFiles.filter(({ path: filePath }) => filePath.toLowerCase().startsWith('assets/tour-packages/'))
  }
  return []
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
