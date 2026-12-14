import { getBrandLogoUrl } from '../assetLibrary.js'
import { companyAddress, founderName, officeCity } from '../contactDetails.js'
import { canonicalUrl, siteName } from './canonical.js'
import { findTravelPage } from './travelPages.js'
import { getTravelPhotography, homeHero } from '../travelPhotography.js'
import { getTranslation, resolvePublicPath } from '../i18n/publication.js'
import { tourismPhotography } from './tourismPages.js'

const sitePages = {
  '/': {
    title: 'India Tour Packages & Custom Holidays',
    description: 'Explore India with Royal Yatri. Discover Golden Triangle tours, luxury holidays, private trips, family vacations and customized India tour packages.',
    social: {
      openGraphDescription: 'Discover India with Royal Yatri. Explore private tours, luxury holidays, Golden Triangle tours and customized travel experiences.',
      openGraphImageAlt: 'Discover the beauty of Udaipur and Lake Pichola with Royal Yatri',
      twitterDescription: 'Explore customized India tours, private trips and luxury travel experiences with Royal Yatri.',
      twitterImageAlt: 'Udaipur City Palace and Lake Pichola',
    },
  },
  '/about': {
    title: `About Royal Yatri | Founder ${founderName}`,
    description: `${founderName} founded Royal Yatri, a travel agency based in ${companyAddress}. We plan private tours and family holidays across India.`,
  },
  '/contact': {
    title: `Contact Royal Yatri in ${officeCity} | India Tour Quotes`,
    description: `Contact Royal Yatri in ${companyAddress}. Call, email or message us on WhatsApp to plan your India trip and request a quote.`,
  },
  '/faq': {
    title: 'India Tour Planning FAQs',
    description: 'Find answers about booking India tours, tailoring an itinerary, choosing a private or group trip, and arranging hotels or local transport.',
  },
}

const defaultImageAlt = 'Royal Yatri logo'
const amberFortSocialImage = '/images/seo/amber-fort-social.jpg'
const socialImageSizes = {
  [homeHero.src]: { width: homeHero.width, height: homeHero.height },
  [amberFortSocialImage]: { width: 1200, height: 600 },
}

function baseMetadata(pathname) {
  if (pathname === '/admin') return { title: siteName + ' Admin', robots: 'noindex, nofollow' }

  const page = findTravelPage(pathname) ?? sitePages[pathname]
  if (!page) return {
    title: 'Page not found | ' + siteName,
    description: 'Find travel guides and India tour packages from Royal Yatri.',
    robots: 'noindex, follow',
  }

  const hasPageDetails = page.pageType === 'tour' ? page.itinerary?.length : page.highlights?.length
  const incompleteGuide = !page.tourism && page.pageType && !['directory', 'blog', 'article', 'policy', 'hotel-directory', 'hotel-guide', 'hotel-property'].includes(page.pageType) &&
    !(page.intro && page.heroImage && hasPageDetails && page.faqs?.length)
  const photo = pathname === '/' ? { src: homeHero.src, alt: homeHero.descriptions.en.alt }
    : page.tourism ? tourismPhotography(page, getTravelPhotography).hero : getTravelPhotography(page.photoPath ?? pathname).hero
  const pageImage = photo?.src ?? page.heroImage
  const heroImage = pageImage === '/logo.webp' || pageImage === '/logo.png'
    ? getBrandLogoUrl()
    : pageImage ?? getBrandLogoUrl()
  const image = heroImage === '/amber-fort-hero.webp' ? amberFortSocialImage : heroImage
  const title = page.seoTitle ?? page.title

  return {
    title: title.includes(siteName) ? title : title + ' | ' + siteName,
    description: page.description,
    robots: page.published === false || page.index === false || incompleteGuide ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    canonicalPath: page.canonicalPath,
    image: image.startsWith('photo-')
      ? 'https://images.unsplash.com/' + image + '?auto=format&fit=crop&w=1200&q=85'
      : canonicalUrl(image),
    imageAlt: photo?.alt ?? page.heroAlt ?? defaultImageAlt,
    imageSize: socialImageSizes[image] ?? (photo?.width && { width: photo.width, height: photo.height }),
    social: page.social,
    article: ['guide', 'article', 'hotel-guide'].includes(page.pageType),
  }
}

export function getMetadata(pathname, language = 'en') {
  const base = baseMetadata(pathname)
  if (pathname === '/404' || pathname === '/admin') return base
  const canonicalEdition = getTranslation('en', pathname)
  const translation = getTranslation(language, pathname) ?? canonicalEdition
  const { path: canonicalPath } = resolvePublicPath(canonicalEdition?.canonicalPath || base.canonicalPath || pathname)
  return {
    ...base,
    language,
    title: translation?.title || base.title,
    description: translation?.description || base.description,
    social: language === 'en' ? base.social : undefined,
    imageAlt: translation?.imageAlt || (pathname === '/' && homeHero.descriptions[language]?.alt) ||
      translation?.messages?.[base.imageAlt] || base.imageAlt,
    robots: canonicalEdition?.index === false ? 'noindex, follow' : base.robots,
    canonical: canonicalUrl(canonicalPath === '/404' || canonicalPath === '/admin' ? pathname : canonicalPath),
  }
}
