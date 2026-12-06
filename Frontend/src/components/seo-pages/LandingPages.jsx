import { Local } from '../../i18n/Localized.jsx'
import Breadcrumbs from './Breadcrumbs.jsx'
import { getBrandLogoUrl } from '../../assetLibrary.js'
import { getPackageCatalogLink } from '../../seo/seoLandingPages.js'
import { findTravelPage, getLandingAction } from '../../seo/travelPages.js'
import { getTravelPhotography } from '../../travelPhotography.js'
import { PageContents, PageMasthead } from './PageMasthead.jsx'
import { TravelGallery } from './TravelPhoto.jsx'

function imageUrl(image) {
  if (image === '/logo.webp' || image === '/logo.png') return getBrandLogoUrl()
  if (image.startsWith('/') || image.startsWith('http') || image.startsWith('data:')) return image
  return 'https://images.unsplash.com/' + image + '?auto=format&fit=crop&w=1200&q=85'
}

function LandingPage({ page, audienceLabel }) {
  const action = getLandingAction(page)
  const packageLink = getPackageCatalogLink(page)
  const { hero, gallery } = getTravelPhotography(page.path, { city: page.pageType === 'city' })
  const heroPhoto = hero ?? {
    src: imageUrl(page.heroImage), alt: page.heroAlt, caption: page.heroAlt, credit: page.heroCredit,
  }
  const travelFacts = [
    ['Nearest airport', page.airport],
    ['Nearest railway station', page.railway],
    ['Local culture and food', page.culture],
    ['Recommended duration', page.duration],
  ].filter(([, value]) => value)
  const contents = [
    ['places', 'Places to explore'],
    ...(gallery.length ? [['travel-photos', 'In pictures']] : []),
    ['experiences', 'Experiences'],
    ['travel-information', 'Travel information'],
    ...(page.routePlan ? [['suggested-route', 'Suggested itinerary']] : []),
    ['tour-ideas', 'Tours'],
    ['questions', 'FAQs'],
  ]

  return (
    <Local.article className="seo-landing-page">
      <Breadcrumbs page={page} />

      <PageMasthead label={audienceLabel} title={page.title} intro={page.intro} photo={heroPhoto}>
        <Local.div className="travel-masthead-actions">
          <Local.a className="button button-dark" href={action.href}>{action.label}</Local.a>
          <Local.a className="button button-ghost" href="#places">Explore this guide</Local.a>
        </Local.div>
      </PageMasthead>

      <PageContents links={contents} />

      <Local.section className="section seo-content-section" id="places">
        <Local.div className="section-heading">
          <Local.div><Local.h2>Places to explore</Local.h2></Local.div>
        </Local.div>
        <Local.div className="seo-highlight-grid">
          {page.highlights.map(({ title, detail }) => (
            <Local.article className="seo-highlight-card" key={title}>
              <Local.h3>{title}</Local.h3>
              <Local.p>{detail}</Local.p>
            </Local.article>
          ))}
        </Local.div>
      </Local.section>

      <TravelGallery photos={gallery} title={page.galleryTitle ?? 'Ideas for your itinerary'} />

      <Local.section className="section seo-experiences-section" id="experiences">
        <Local.h2>Things to do</Local.h2>
        <Local.ul className="seo-experiences-list">
          {page.experiences.map((experience) => <Local.li key={experience}>{experience}</Local.li>)}
        </Local.ul>
      </Local.section>

      <Local.section className="section seo-travel-info-section" id="travel-information">
        <Local.h2>Travel information</Local.h2>
        <Local.div className="seo-travel-info-grid">
          <Local.article><Local.h3>Best time to visit</Local.h3><Local.p>{page.bestTime}</Local.p></Local.article>
          <Local.article><Local.h3>How to reach</Local.h3><Local.p>{page.reach}</Local.p></Local.article>
          {travelFacts.map(([title, detail]) => <Local.article key={title}><Local.h3>{title}</Local.h3><Local.p>{detail}</Local.p></Local.article>)}
          <Local.article><Local.h3>Where to stay</Local.h3><Local.p>{page.stay}</Local.p></Local.article>
          <Local.article><Local.h3>Getting around</Local.h3><Local.p>{page.transport}</Local.p></Local.article>
        </Local.div>
        {page.officialReference && <Local.p className="seo-official-reference">Check current visitor information with <Local.a href={page.officialReference[1]}>{page.officialReference[0]}</Local.a>.</Local.p>}
      </Local.section>

      {page.routePlan && <section className="section seo-content-section" id="suggested-route">
        <Local.h2>Suggested itinerary</Local.h2>
        {page.routePlan.map((line) => <Local.p key={line}>{line}</Local.p>)}
      </section>}

      <Local.section className="section seo-package-section" id="tour-ideas">
        <Local.div>
          <Local.h2>Tour packages and experiences</Local.h2>
          <Local.p>{page.tourInfo}</Local.p>
        </Local.div>
        <Local.div className="seo-package-actions">
          <Local.a className="button button-light" href={packageLink.href}>{packageLink.label}</Local.a>
          <Local.a className="seo-secondary-cta" href={action.href}>{action.label}</Local.a>
        </Local.div>
      </Local.section>

      <Local.section className="section seo-faq-section" id="questions">
        <Local.h2>Frequently asked questions</Local.h2>
        <Local.div className="seo-faq-list">
          {page.faqs.map(({ question, answer }) => (
            <Local.details key={question}>
              <Local.summary>{question}</Local.summary>
              <Local.p>{answer}</Local.p>
            </Local.details>
          ))}
        </Local.div>
      </Local.section>

      {page.links.length > 0 && (
        <Local.section className="section travel-links-section seo-related-section">
          <Local.h2>Related destinations and tours</Local.h2>
          <Local.div className="travel-links">
            {page.links.map((path) => {
              const relatedPage = findTravelPage(path)
              return (
                <Local.a href={path} key={path}>
                  <Local.strong>{relatedPage?.title ?? path}</Local.strong>
                </Local.a>
              )
            })}
          </Local.div>
        </Local.section>
      )}

    </Local.article>
  )
}

export function DestinationLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel="EXPLORE INDIA" />
}

export function AttractionLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel="LANDMARK GUIDE" />
}

export function IndiaTourismLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel="INDIA TRAVEL GUIDE" />
}

export function ForeignTouristLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel="TRAVEL TO INDIA" />
}

export function DestinationRegionLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel="EXPLORE BY REGION" />
}

export function StateDestinationLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel="STATE TRAVEL GUIDE" />
}

export function CityDestinationLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel="DESTINATION GUIDE" />
}

export function DestinationIntentLandingPage({ page }) {
  return <LandingPage page={page} audienceLabel={page.pageType === 'guide' ? 'PRACTICAL TRAVEL GUIDE' : 'PLAN YOUR TRIP'} />
}
