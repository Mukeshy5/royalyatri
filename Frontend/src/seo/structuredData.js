import { getBrandLogoUrl } from '../assetLibrary.js'
import {
  founderName, instagramUrl, officeCity, officeState, supportEmail, supportPhoneNumber, supportWhatsAppUrl,
} from '../contactDetails.js'
import { canonicalUrl, siteLanguage, siteName } from './canonical.js'
import { getPageBreadcrumbs } from './seoLandingPages.js'
import { findTravelPage, packagesPath } from './travelPages.js'
import { cleanLink, getTranslation } from '../i18n/publication.js'
import { hotelAmenities } from './hotelPages.js'

const organization = { '@id': canonicalUrl('/#organization') }
const website = { '@id': canonicalUrl('/#website') }
const destinationTypes = new Set(['destination', 'region', 'state', 'city', 'india'])

export function getStructuredData(pathname, metadata, language = siteLanguage) {
  const url = canonicalUrl(pathname)
  if (metadata.canonical !== url || metadata.robots.includes('noindex')) return undefined

  const page = findTravelPage(pathname)
  const messages = getTranslation(language, pathname)?.messages
  const text = (value) => messages?.[value] ?? value
  const pageId = url + '#webpage'
  const webPage = {
    '@type': pathname === '/about' ? 'AboutPage' : pathname === '/contact' ? 'ContactPage'
      : 'WebPage',
    '@id': pageId,
    url,
    name: page ? text(page.title) : metadata.title,
    description: metadata.description,
    primaryImageOfPage: { '@type': 'ImageObject', url: metadata.image },
    isPartOf: website,
    publisher: organization,
    inLanguage: language,
  }
  if (pathname === '/about' || pathname === '/contact') webPage.mainEntity = organization
  const graph = [
    {
      '@type': ['Organization', 'TravelAgency'],
      ...organization,
      name: siteName,
      url: canonicalUrl('/'),
      description: 'Royal Yatri provides customized India tours, private trips, luxury holidays and travel experiences.',
      founder: { '@type': 'Person', '@id': canonicalUrl('/about#founder'), name: founderName },
      address: {
        '@type': 'PostalAddress',
        addressLocality: officeCity,
        addressRegion: officeState,
        addressCountry: 'IN',
      },
      logo: { '@type': 'ImageObject', url: canonicalUrl(getBrandLogoUrl()) },
      email: supportEmail,
      telephone: supportPhoneNumber.replaceAll(' ', ''),
      areaServed: { '@type': 'Country', name: 'India' },
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: supportEmail, url: supportWhatsAppUrl },
      sameAs: [instagramUrl],
    },
    {
      '@type': 'WebSite',
      ...website,
      name: siteName,
      url: canonicalUrl('/'),
      publisher: organization,
      inLanguage: siteLanguage,
    },
    webPage,
  ]
  if (page) {
    const breadcrumbs = getPageBreadcrumbs(page, findTravelPage)
    const breadcrumbId = url + '#breadcrumb'
    webPage.breadcrumb = { '@id': breadcrumbId }
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: breadcrumbs.map(({ label, path }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: text(label),
        item: canonicalUrl(cleanLink(path)),
      })),
    })

    const entity = {
      name: text(page.title),
      description: metadata.description,
      url,
      image: metadata.image,
    }
    if (destinationTypes.has(page.pageType) || page.path === '/india' || page.pageType === 'attraction') {
      graph.push({
        '@type': page.pageType === 'attraction' ? 'TouristAttraction' : 'TouristDestination',
        '@id': url + '#destination',
        ...entity,
        name: text(page.breadcrumbLabel ?? page.title),
      })
      webPage.mainEntity = { '@id': url + '#destination' }
    }
    if (page.pageType === 'tour') {
      graph.push({
        '@type': 'TouristTrip',
        '@id': url + '#trip',
        ...entity,
        provider: organization,
        itinerary: {
          '@type': 'ItemList',
          itemListElement: page.itinerary.map(([name, description], index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: text(name),
            description: text(description),
          })),
        },
      })
      webPage.mainEntity = { '@id': url + '#trip' }
    }
    if (page.pageType === 'foreign') {
      graph.push({
        '@type': 'Service',
        '@id': url + '#travel-service',
        ...entity,
        provider: organization,
        areaServed: { '@type': 'Country', name: 'India' },
      })
      webPage.mainEntity = { '@id': url + '#travel-service' }
    }
    if (['guide', 'article', 'hotel-guide'].includes(page.pageType)) {
      graph.push({
        '@type': page.pageType === 'article' ? 'BlogPosting' : 'Article',
        '@id': url + '#article',
        headline: text(page.title),
        description: metadata.description,
        image: metadata.image,
        mainEntityOfPage: { '@id': pageId },
        author: organization,
        publisher: organization,
        inLanguage: language,
        ...(page.sources?.length && { citation: page.sources.map(([, source]) => source) }),
      })
      webPage.mainEntity = { '@id': url + '#article' }
    }
    if (page.path === packagesPath || ['directory', 'blog', 'collection', 'hotel-directory'].includes(page.pageType)) webPage['@type'] = 'CollectionPage'
    if (page.hotel) {
      const { hotel } = page
      const hotelId = url + '#hotel'
      graph.push({
        '@type': ['Hotel', 'LodgingBusiness'],
        '@id': hotelId,
        name: hotel.name,
        description: text(hotel.description),
        url: hotel.website,
        address: {
          '@type': 'PostalAddress', addressLocality: hotel.city,
          addressRegion: hotel.region, addressCountry: 'IN',
        },
        containedInPlace: { '@type': 'Place', name: hotel.locality },
        ...(hotel.amenities?.length && { amenityFeature: hotel.amenities.map((key) => ({
          '@type': 'LocationFeatureSpecification', name: text(hotelAmenities[key]), value: true,
        })) }),
        ...(hotel.classification && (!hotel.classification.validThrough ||
          hotel.classification.validThrough >= new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date())) && { starRating: {
          '@type': 'Rating', ratingValue: hotel.classification.stars,
          author: { '@type': 'Organization', name: hotel.classification.authority, url: hotel.classification.url },
        } }),
        mainEntityOfPage: { '@id': pageId },
      })
      webPage.mainEntity = { '@id': hotelId }
    }
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}
