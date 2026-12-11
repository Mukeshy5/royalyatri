import { getBrandLogoUrl } from '../assetLibrary.js'
import { canonicalUrl, siteName } from './canonical.js'
import { findTravelPage } from './travelPages.js'
import { getTravelPhotography, homeHero } from '../travelPhotography.js'
import { getDefaultLanguage, getLanguages, getTranslation, localizedPath, resolvePublicPath } from '../i18n/publication.js'

const sitePages = {
  '/': {
    title: 'India Tour Packages & Custom Holidays',
    description: 'Plan India tours with Royal Yatri. Explore Golden Triangle itineraries, private and luxury tours, family holidays, and tailor-made trips for visitors to India.',
  },
  '/about': {
    title: 'About Royal Yatri | Thoughtful India Journeys',
    description: 'Learn how Royal Yatri plans thoughtful India journeys around the places travellers are curious about and the way they like to travel.',
  },
  '/contact': {
    title: 'Contact Royal Yatri for an India Tour Quote',
    description: 'Talk to Royal Yatri about your India itinerary. Send an enquiry, email the travel team, or message us on WhatsApp to discuss dates, routes and group size.',
  },
  '/faq': {
    title: 'India Tour Planning FAQs',
    description: 'Find answers about booking India tours, tailoring an itinerary, choosing a private or group trip, and arranging hotels or local transport.',
  },
}

const defaultImageAlt = 'Royal Yatri logo'

function baseMetadata(pathname) {
  const page = findTravelPage(pathname) ?? sitePages[pathname]
  if (!page) return {
    title: 'Page not found | ' + siteName,
    description: 'Find travel guides and India tour packages from Royal Yatri.',
    robots: 'noindex, follow',
  }

  const hasPageDetails = page.pageType === 'tour' ? page.itinerary?.length : page.highlights?.length
  const incompleteGuide = page.pageType && !['directory', 'blog', 'article', 'policy', 'hotel-directory', 'hotel-guide', 'hotel-property'].includes(page.pageType) &&
    !(page.intro && page.heroImage && hasPageDetails && page.faqs?.length)
  const photo = pathname === '/' ? { src: homeHero.src, alt: homeHero.descriptions.en.alt }
    : getTravelPhotography(page.photoPath ?? pathname).hero
  const pageImage = photo?.src ?? page.heroImage
  const heroImage = pageImage === '/logo.webp' || pageImage === '/logo.png'
    ? getBrandLogoUrl()
    : pageImage ?? getBrandLogoUrl()
  const image = heroImage === '/amber-fort-hero.webp' ? '/images/seo/amber-fort-social.jpg' : heroImage
  const title = page.seoTitle ?? page.title

  return {
    title: title.includes(siteName) ? title : title + ' | ' + siteName,
    description: page.description,
    robots: page.published === false || incompleteGuide ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    canonicalPath: page.canonicalPath,
    image: image.startsWith('photo-')
      ? 'https://images.unsplash.com/' + image + '?auto=format&fit=crop&w=1200&q=85'
      : canonicalUrl(image),
    imageAlt: photo?.alt ?? page.heroAlt ?? defaultImageAlt,
    article: ['guide', 'article', 'hotel-guide'].includes(page.pageType),
  }
}

function metadataForLanguage(pathname, language, base) {
  if (!base || pathname === '/404') return base
  const translation = getTranslation(language, pathname)
  const target = base.canonicalPath ?? pathname
  const override = translation?.canonicalPath
  const canonicalPath = override ||
    localizedPath(language === 'en' || getTranslation(language, target) ? language : 'en', target)
  return {
    ...base,
    language,
    title: translation?.title || base.title,
    description: translation?.description || base.description,
    imageAlt: translation?.imageAlt || (pathname === '/' && homeHero.descriptions[language]?.alt) ||
      translation?.messages?.[base.imageAlt] || base.imageAlt,
    robots: translation?.index === false ? 'noindex, follow' : base.robots,
    canonical: canonicalUrl(canonicalPath),
  }
}

export function getMetadata(pathname, language = 'en') {
  const base = baseMetadata(pathname)
  const metadata = metadataForLanguage(pathname, language, base)
  if (!metadata.canonical || metadata.robots.includes('noindex') ||
    metadata.canonical !== canonicalUrl(localizedPath(language, pathname))) return metadata
  const alternates = getLanguages().flatMap(({ code }) => {
    if (code !== 'en' && !getTranslation(code, pathname)) return []
    const variant = metadataForLanguage(pathname, code, base)
    return variant.robots.includes('noindex') || variant.canonical !== canonicalUrl(localizedPath(code, pathname))
      ? [] : [{ language: code, href: variant.canonical }]
  })
  if (alternates.length > 1) {
    const fallback = alternates.find((variant) => variant.language === getDefaultLanguage()) ?? alternates[0]
    alternates.push({ ...fallback, language: 'x-default' })
  }
  return { ...metadata, alternates: alternates.length > 1 ? alternates : [] }
}

export function getMetadataForUrl(url) {
  const { path, language } = resolvePublicPath(url)
  return getMetadata(path, language)
}
