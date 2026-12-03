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
    ['tour-ideas', 'Tours'],
    ['questions', 'FAQs'],
  ]

  return (
    <article className="seo-landing-page">
      <Breadcrumbs page={page} />

      <PageMasthead label={audienceLabel} title={page.title} intro={page.intro} photo={heroPhoto}>
        <div className="travel-masthead-actions">
          <a className="button button-dark" href={action.href}>{action.label}</a>
          <a className="button button-ghost" href="#places">Explore this guide</a>
        </div>
      </PageMasthead>

      <PageContents links={contents} />

      <section className="section seo-content-section" id="places">
        <div className="section-heading">
          <div><h2>Places to explore</h2></div>
        </div>
        <div className="seo-highlight-grid">
          {page.highlights.map(({ title, detail }) => (
            <article className="seo-highlight-card" key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
      </section>

      <TravelGallery photos={gallery} title={page.galleryTitle ?? 'Ideas for your itinerary'} />

      <section className="section seo-experiences-section" id="experiences">
        <h2>Things to do</h2>
        <ul className="seo-experiences-list">
          {page.experiences.map((experience) => <li key={experience}>{experience}</li>)}
        </ul>
      </section>

      <section className="section seo-travel-info-section" id="travel-information">
        <h2>Travel information</h2>
        <div className="seo-travel-info-grid">
          <article><h3>Best time to visit</h3><p>{page.bestTime}</p></article>
          <article><h3>How to reach</h3><p>{page.reach}</p></article>
          {travelFacts.map(([title, detail]) => <article key={title}><h3>{title}</h3><p>{detail}</p></article>)}
          <article><h3>Where to stay</h3><p>{page.stay}</p></article>
          <article><h3>Getting around</h3><p>{page.transport}</p></article>
        </div>
        {page.officialReference && <p className="seo-official-reference">Check current visitor information with <a href={page.officialReference[1]}>{page.officialReference[0]}</a>.</p>}
      </section>

      <section className="section seo-package-section" id="tour-ideas">
        <div>
          <h2>Tour packages and experiences</h2>
          <p>{page.tourInfo}</p>
        </div>
        <div className="seo-package-actions">
          <a className="button button-light" href={packageLink.href}>{packageLink.label}</a>
          <a className="seo-secondary-cta" href={action.href}>{action.label}</a>
        </div>
      </section>

      <section className="section seo-faq-section" id="questions">
        <h2>Frequently asked questions</h2>
        <div className="seo-faq-list">
          {page.faqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      {page.links.length > 0 && (
        <section className="section travel-links-section seo-related-section">
          <h2>Related destinations and tours</h2>
          <div className="travel-links">
            {page.links.map((path) => {
              const relatedPage = findTravelPage(path)
              return (
                <a href={path} key={path}>
                  <strong>{relatedPage?.title ?? path}</strong>
                </a>
              )
            })}
          </div>
        </section>
      )}

    </article>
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
