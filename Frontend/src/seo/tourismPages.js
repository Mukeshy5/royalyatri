import photoVariants from './tourismPhotoVariants.js'
import editorialPhotos from './tourismEditorialPhotos.js'

const types = {
  destination: 'destination',
  temple: 'attraction',
  jyotirlinga: 'attraction',
  state: 'state',
  season: 'guide',
  collection: 'collection',
  article: 'article',
  package: 'tour',
  'tour-collection': 'collection',
}

export function compileTourismPages(snapshot) {
  return (snapshot?.pages ?? []).map((page) => ({
    ...page,
    pageType: types[page.kind],
    tourism: true,
    links: page.links ?? [],
    packages: page.packages ?? [],
  }))
}

export function tourismPhotography(page, getPhotography) {
  const regional = getPhotography(page.photoPath ?? page.path)
  const inheritedHero = regional.hero && page.photoContext
    ? { ...regional.hero, context: 'Regional travel context' } : regional.hero
  const editorial = page.photoKey && Object.hasOwn(editorialPhotos, page.photoKey) ? editorialPhotos[page.photoKey] : null
  return {
    hero: page.hero ?? responsiveTourismPhoto(editorial ?? inheritedHero),
    gallery: page.gallery?.length ? page.gallery : page.photoContext ? [] : regional.gallery.map((photo) => responsiveTourismPhoto(photo, true)),
  }
}

export function responsiveTourismPhoto(photo, card = false) {
  const variants = photo && photoVariants[photo.file]
  if (!(variants || photo?.srcSet)) return photo
  return { ...photo, ...variants, sizes: card ? '(max-width: 460px) 92vw, (max-width: 760px) 45vw, 28vw'
    : '(max-width: 960px) 92vw, 50vw' }
}
