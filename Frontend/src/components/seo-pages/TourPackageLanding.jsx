import Breadcrumbs from './Breadcrumbs.jsx'
import { getBrandLogoUrl } from '../../assetLibrary.js'
import { featuredTourPackages } from '../../seo/featuredTourPackages.js'
import { findTravelPage, getLandingAction } from '../../seo/travelPages.js'
import { getTravelPhotography } from '../../travelPhotography.js'
import { PageContents, PageMasthead } from './PageMasthead.jsx'
import { TravelGallery } from './TravelPhoto.jsx'

export function TourPackageLinks({ heading, packages }) {
  return (
    <section className="section tour-package-related">
      <h2>{heading}</h2>
      <ul className="tour-package-links">
        {packages.map((tour) => (
          <li key={tour.path}>
            <a href={tour.path}>
              <span className="tour-package-link-name">{tour.menuLabel}</span>
              <span className="tour-package-link-route">{tour.route} · {tour.itinerary.length} days</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function TourPackageLanding({ page }) {
  const action = getLandingAction(page)
  const related = featuredTourPackages.filter(({ path }) => path !== page.path)
  const { hero, gallery } = getTravelPhotography(page.path)
  const heroPhoto = hero ?? {
    src: page.heroImage === '/logo.webp' || page.heroImage === '/logo.png'
      ? getBrandLogoUrl()
      : page.heroImage,
    alt: page.heroAlt, caption: page.heroAlt, credit: page.heroCredit,
  }
  const contents = [
    ['itinerary', 'Day-by-day itinerary'],
    ...(gallery.length ? [['travel-photos', 'In pictures']] : []),
    ['tour-faqs', 'Tour FAQs'],
  ]

  return (
    <article className="tour-package-page">
      <Breadcrumbs page={page} />
      <PageMasthead label="Tour itinerary" title={page.title} intro={page.intro} photo={heroPhoto} variant="tour">
        <dl className="tour-package-facts">
          <div><dt>Suggested duration</dt><dd>{page.itinerary.length} days</dd></div>
          <div><dt>Route</dt><dd>{page.route}</dd></div>
        </dl>
        <div className="travel-masthead-actions">
          <a className="button button-light" href={action.href}>{action.label}</a>
        </div>
      </PageMasthead>
      <PageContents links={contents} />
      <div className="section tour-package-details" id="itinerary">
        <section>
          <h2>Suggested itinerary</h2>
          <ol className="tour-package-days" role="list">
            {page.itinerary.map(([title, detail], index) => (
              <li key={title}>
                <span className="tour-package-day">Day {index + 1}</span>
                <div><h3>{title}</h3><p>{detail}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <aside className="tour-package-plan">
          <h2>Plan your trip</h2>
          <p>Share your dates and group size for a quote with itemised stays, transfers and sightseeing.</p>
          <ul>{page.planning.map((note) => <li key={note}>{note}</li>)}</ul>
          <a className="button button-dark" href={action.href}>{action.label}</a>
          <ul className="tour-package-guide-links" aria-label="Destination guides">
            {page.links.map((path) => {
              const guide = findTravelPage(path)
              return <li key={path}><a href={path}>{guide.breadcrumbLabel ?? guide.title}</a></li>
            })}
          </ul>
        </aside>
      </div>
      <TravelGallery photos={gallery} title="What to see along the route" />
      <section className="section tour-package-questions" id="tour-faqs">
        <h2>Tour FAQs</h2>
        <div className="seo-faq-list">
          {page.faqs.map(({ question, answer }) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </div>
      </section>
      <TourPackageLinks heading="Explore more tours" packages={related} />
    </article>
  )
}
