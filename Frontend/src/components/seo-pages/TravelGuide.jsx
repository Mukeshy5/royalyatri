import { Local } from '../../i18n/Localized.jsx'
import { findTravelPage } from '../../seo/travelPages.js'
import { travelGuideTopics } from '../../seo/travelBlog.js'
import { hotelLinksForTravelPage } from '../../seo/hotelPages.js'
import Breadcrumbs from './Breadcrumbs.jsx'
import { PageMasthead } from './PageMasthead.jsx'

export default function TravelGuide({ page }) {
  const index = page.pageType === 'blog'
  const links = index ? [...travelGuideTopics, ...(hotelLinksForTravelPage.get(page.path) ?? [])
    .map((path) => [path, 'Hotels and stays'])] : page.links.map((path) => [path, findTravelPage(path)?.title])
  return <article>
    <Breadcrumbs page={page} />
    <PageMasthead title={page.title} intro={page.intro} label="Travel guides">
      <div className="travel-masthead-actions"><Local.a className="button button-dark" href="/contact">Plan a trip</Local.a></div>
    </PageMasthead>
    {!index && <section className="section seo-content-section">
      <div className="seo-highlight-grid">
        {page.sections.map(([title, text]) => <article className="seo-highlight-card" key={title}>
          <Local.h2>{title}</Local.h2><Local.p>{text}</Local.p>
        </article>)}
      </div>
    </section>}
    <section className="section travel-links-section">
      {!index && <Local.h2>Related destinations and tours</Local.h2>}
      <div className="travel-links">
        {links.map(([path, title]) => <Local.a key={path} href={path}><Local.strong>{title}</Local.strong></Local.a>)}
      </div>
    </section>
  </article>
}
