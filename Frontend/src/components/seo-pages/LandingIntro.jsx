import { Local } from '../../i18n/Localized.jsx'
import { findTravelPage, getLandingAction, internationalPath, onlinePaymentPath } from '../../seo/travelPages.js'
import { hotelBookingPath } from '../../seo/hotelPages.js'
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
import TravelGuide from './TravelGuide.jsx'
import TourismPage from './TourismPage.jsx'
import SeoCategoryContent from './SeoCategoryContent.jsx'
import InternationalToursNotice from '../InternationalToursNotice.jsx'
import { getTravelPhotography } from '../../travelPhotography.js'
import { PageContents, PageMasthead } from './PageMasthead.jsx'
import { TravelGallery } from './TravelPhoto.jsx'

export default function LandingIntro({ page, tours, error, loading }) {
  if (page.tourism) return <TourismPage page={page} tours={tours} error={error} loading={loading} />
  if (['blog', 'article', 'policy'].includes(page.pageType)) return <TravelGuide page={page} />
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

    if (PageComponent) return <><PageComponent page={page} /><SeoCategoryContent path={page.path} /></>
  }

  const action = getLandingAction(page)
  const { hero, gallery } = getTravelPhotography(page.path)
  const isInternational = page.path.startsWith(internationalPath)
  const planningHeadings = ['Start with your priorities', 'Check the practical details', 'Confirm the arrangements']
  const planningDetails = page.planning?.items.map((detail, index) => ({
    title: planningHeadings[index] ?? 'A useful detail to share',
    detail,
  })) ?? [
    { title: 'Choose your priorities', detail: page.description },
    { title: 'Check dates and availability', detail: 'Share your preferred travel period so route timing and current service availability can be discussed together.' },
    { title: 'Confirm the arrangements', detail: 'Review the written itinerary, inclusions, payment details and booking terms before confirming your plans.' },
  ]
  const contents = [
    ['planning', 'Planning details'],
    ...(gallery.length ? [['travel-photos', 'In pictures']] : []),
    ...(page.links.length ? [['related-travel', isInternational ? 'Destinations' : 'Related trips']] : []),
  ]

  return (
    <>
      <Breadcrumbs page={page} />
      <PageMasthead label={isInternational ? 'International travel' : 'Trip planning'} title={page.title}
        intro={page.description} photo={hero} variant={isInternational ? 'directory' : 'service'}>
        <Local.div className="travel-masthead-actions">
          <Local.a className="button button-dark" href={action.href}>{action.label}</Local.a>
          {page.path === onlinePaymentPath && <Local.a className="text-link" href={hotelBookingPath}>Hotels and stays</Local.a>}
        </Local.div>
      </PageMasthead>
      <PageContents links={contents} />
      <Local.section className="section travel-planning-section" id="planning">
        {isInternational && <InternationalToursNotice />}
        <Local.div className="section-heading">
          <Local.div>
            <Local.h2>{page.planning?.title ?? 'Plan the details with confidence'}</Local.h2>
            {page.planning?.intro && <Local.p>{page.planning.intro}</Local.p>}
          </Local.div>
        </Local.div>
        <Local.div className="planning-detail-grid">
          {planningDetails.map(({ title, detail }) => (
            <Local.article key={title}><Local.h3>{title}</Local.h3><Local.p>{detail}</Local.p></Local.article>
          ))}
        </Local.div>
      </Local.section>
      <SeoCategoryContent path={page.path} />
      <TravelGallery photos={gallery} title={page.galleryTitle ?? 'What your trip could include'} />
      {page.links.length > 0 && (
        <Local.section className="section travel-links-section" id="related-travel">
          <Local.h2>{page.path === internationalPath ? 'Choose a destination' : 'Explore related trips'}</Local.h2>
          <Local.div className="travel-links">
            {page.links.map((path) => {
              const link = findTravelPage(path)
              const photo = page.path === internationalPath ? getTravelPhotography(path).hero : null
              return (
                <Local.a className={photo ? 'travel-link-with-image' : undefined} href={path} key={path}>
                  {photo && <Local.img src={photo.src} alt={photo.alt} loading="lazy" />}
                  <Local.span className="travel-link-copy">
                    <Local.strong>{link?.title ?? path}</Local.strong>
                    {link?.description && <Local.span className="travel-link-description">{link.description}</Local.span>}
                  </Local.span>
                </Local.a>
              )
            })}
          </Local.div>
        </Local.section>
      )}
      <Local.aside className="planning-enquiry-note">
        <Local.div><Local.h2>Talk through your plans</Local.h2><Local.p>Share your preferred dates, number of travellers and any important service or accessibility needs.</Local.p></Local.div>
        <Local.a className="button button-light" href={action.href}>{action.label}</Local.a>
      </Local.aside>
    </>
  )
}
