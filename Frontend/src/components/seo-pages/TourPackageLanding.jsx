import { Local } from '../../i18n/Localized.jsx'
import Breadcrumbs from './Breadcrumbs.jsx'
import { getBrandLogoUrl } from '../../assetLibrary.js'
import { featuredTourPackages } from '../../seo/featuredTourPackages.js'
import { findTravelPage, getLandingAction } from '../../seo/travelPages.js'
import { getTravelPhotography } from '../../travelPhotography.js'
import { PageContents, PageMasthead } from './PageMasthead.jsx'
import { TravelGallery } from './TravelPhoto.jsx'

export function TourPackageLinks({ heading, packages }) {
  return (
    <Local.section className="section tour-package-related">
      <Local.h2>{heading}</Local.h2>
      <Local.ul className="tour-package-links">
        {packages.map((tour) => (
          <Local.li key={tour.path}>
            <Local.a href={tour.path}>
              <Local.span className="tour-package-link-name">{tour.menuLabel}</Local.span>
              <Local.span className="tour-package-link-route">{tour.route} · {tour.itinerary.length} days</Local.span>
            </Local.a>
          </Local.li>
        ))}
      </Local.ul>
    </Local.section>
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
    <Local.article className="tour-package-page">
      <Breadcrumbs page={page} />
      <PageMasthead label="Tour itinerary" title={page.title} intro={page.intro} photo={heroPhoto} variant="tour">
        <dl className="tour-package-facts">
          <Local.div><Local.dt>Suggested duration</Local.dt><Local.dd>{page.itinerary.length} days</Local.dd></Local.div>
          <Local.div><Local.dt>Route</Local.dt><Local.dd>{page.route}</Local.dd></Local.div>
        </dl>
        <Local.div className="travel-masthead-actions">
          <Local.a className="button button-light" href={action.href}>{action.label}</Local.a>
        </Local.div>
      </PageMasthead>
      <PageContents links={contents} />
      <Local.div className="section tour-package-details" id="itinerary">
        <Local.section>
          <Local.h2>Suggested itinerary</Local.h2>
          <Local.ol className="tour-package-days" role="list">
            {page.itinerary.map(([title, detail], index) => (
              <Local.li key={title}>
                <Local.span className="tour-package-day">Day {index + 1}</Local.span>
                <Local.div><Local.h3>{title}</Local.h3><Local.p>{detail}</Local.p></Local.div>
              </Local.li>
            ))}
          </Local.ol>
        </Local.section>
        <Local.aside className="tour-package-plan">
          <Local.h2>Plan your trip</Local.h2>
          <Local.p>Share your dates and group size for a quote with itemised stays, transfers and sightseeing.</Local.p>
          <Local.ul>{page.planning.map((note) => <Local.li key={note}>{note}</Local.li>)}</Local.ul>
          <Local.a className="button button-dark" href={action.href}>{action.label}</Local.a>
          <Local.ul className="tour-package-guide-links" aria-label="Destination guides">
            {page.links.map((path) => {
              const guide = findTravelPage(path)
              return <Local.li key={path}><Local.a href={path}>{guide.breadcrumbLabel ?? guide.title}</Local.a></Local.li>
            })}
          </Local.ul>
        </Local.aside>
      </Local.div>
      <TravelGallery photos={gallery} title="What to see along the route" />
      <Local.section className="section tour-package-questions" id="tour-faqs">
        <Local.h2>Tour FAQs</Local.h2>
        <Local.div className="seo-faq-list">
          {page.faqs.map(({ question, answer }) => (
            <Local.details key={question}><Local.summary>{question}</Local.summary><Local.p>{answer}</Local.p></Local.details>
          ))}
        </Local.div>
      </Local.section>
      <TourPackageLinks heading="Explore more tours" packages={related} />
    </Local.article>
  )
}
