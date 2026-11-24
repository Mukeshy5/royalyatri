import { findTravelPage, getLandingAction, internationalPath } from '../../seo/travelPages.js'
import {
  AttractionLandingPage,
  CityDestinationLandingPage,
  DestinationIntentLandingPage,
  DestinationRegionLandingPage,
  DestinationLandingPage,
  ForeignTouristLandingPage,
  IndiaTourismLandingPage,
  StateDestinationLandingPage,
} from './LandingPages.jsx'
import Breadcrumbs from './Breadcrumbs.jsx'
import DestinationDirectoryPage from './DestinationDirectory.jsx'
import TourPackageLanding from './TourPackageLanding.jsx'
import { getAssetFromFolder, getPageAssetImages } from '../../assetLibrary.js'

export default function LandingIntro({ page, tours, error, loading }) {
  if (page.pageType === 'tour') {
    return <TourPackageLanding page={page} />
  }

  if (page.pageType === 'directory') {
    return <DestinationDirectoryPage page={page} tours={tours} error={error} loading={loading} />
  }

  if (page.pageType) {
    const PageComponent = {
      destination: DestinationLandingPage,
      attraction: AttractionLandingPage,
      india: IndiaTourismLandingPage,
      foreign: ForeignTouristLandingPage,
      region: DestinationRegionLandingPage,
      state: StateDestinationLandingPage,
      city: CityDestinationLandingPage,
      intent: DestinationIntentLandingPage,
      guide: DestinationIntentLandingPage,
    }[page.pageType]

    if (PageComponent) return <PageComponent page={page} />
  }

  const action = getLandingAction(page)
  const pageImages = getPageAssetImages(page.path)
  const heroImage = pageImages[0]?.src ?? getAssetFromFolder('india/india-travel-guide')
  const planningHeadings = ['Start with your priorities', 'Check the practical details', 'Confirm the arrangements']
  const planningDetails = page.planning?.items.map((detail, index) => ({
    title: planningHeadings[index] ?? 'A useful detail to share',
    detail,
  })) ?? [
    { title: 'Choose your priorities', detail: page.description },
    { title: 'Check dates and availability', detail: 'Share your preferred travel period so route timing and current service availability can be discussed together.' },
    { title: 'Confirm the arrangements', detail: 'Review the written itinerary, inclusions, payment details and booking terms before confirming your plans.' },
  ]

  return (
    <>
      <Breadcrumbs page={page} />
      <section className={`page-hero page-hero-with-image travel-hero${page.path.startsWith(internationalPath) ? ' travel-hero-world' : ''}`}>
        <div className="page-hero-copy">
          <span className="eyebrow">ROYAL YATRI · THOUGHTFUL INDIA TRAVEL</span>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
          <a className="button button-orange" href={action.href}>{action.label} <span aria-hidden="true">&#8599;</span></a>
        </div>
        {heroImage && <img src={heroImage} alt={page.title + ' in India'} fetchPriority="high" />}
      </section>
      {pageImages.length > 1 && (
        <section className="section page-asset-gallery" aria-label={page.title + ' photo gallery'}>
          <div className="section-heading"><div><span className="eyebrow">TRAVEL INSPIRATION</span><h2>See what your journey could include</h2></div></div>
          <div className="page-asset-gallery-grid">
            {pageImages.slice(1, 4).map(({ src, path }, index) => (
              <figure key={path}><img src={src} alt={page.title + ' — image ' + (index + 2)} loading="lazy" /></figure>
            ))}
          </div>
        </section>
      )}
      <section className="section travel-planning-section">
        <div className="section-heading">
          <div><span className="eyebrow">PRACTICAL DETAILS</span>
            <h2>{page.planning?.title ?? 'Plan the details with confidence'}</h2>
            <p>Use these points to make your first enquiry clear and help the team shape a useful response.</p>
          </div>
        </div>
        <div className="planning-detail-grid">
          {planningDetails.map(({ title, detail }, index) => (
            <article key={title}>
              <span className="planning-detail-number">{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
        <aside className="planning-enquiry-note">
          <div><h3>Ready to plan your next step?</h3><p>Share your preferred dates, number of travellers and any important service or accessibility needs.</p></div>
          <a className="button button-dark" href={action.href}>{action.label} <span aria-hidden="true">&#8599;</span></a>
        </aside>
      </section>
      {page.links.length > 0 && (
        <section className="section travel-links-section">
          <h2>{page.path === internationalPath ? 'Choose a destination' : 'Explore related trips'}</h2>
          <div className="travel-links">
            {page.links.map((path) => {
              const link = findTravelPage(path)
              return (
                <a href={path} key={path}>
                  <span className="travel-link-copy">
                    <strong>{link?.title ?? path}</strong>
                    {link?.description && <span className="travel-link-description">{link.description}</span>}
                  </span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}
