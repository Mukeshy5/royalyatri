import { Local } from '../../i18n/Localized.jsx'
import { findTravelPage } from '../../seo/travelPages.js'
import { travelGuideTopics } from '../../seo/travelBlog.js'
import { hotelLinksForTravelPage } from '../../seo/hotelPages.js'
import { getTravelPhotography } from '../../travelPhotography.js'
import Breadcrumbs from './Breadcrumbs.jsx'
import { PageMasthead } from './PageMasthead.jsx'

export default function TravelGuide({ page }) {
  const index = page.pageType === 'blog'
  const policy = page.pageType === 'policy'
  const links = index ? [...travelGuideTopics, ...(hotelLinksForTravelPage.get(page.path) ?? [])
    .map((path) => [path, 'Hotels and stays'])] : page.links.map((path) => [path, findTravelPage(path)?.title ?? 'Contact Royal Yatri'])
  const photo = page.photoPath && getTravelPhotography(page.photoPath).hero
  const stories = index ? page.links.map(findTravelPage).filter((entry) => entry?.kind === 'article') : []
  return <article>
    <Breadcrumbs page={page} />
    <PageMasthead title={page.title} intro={page.intro} photo={photo} label={policy ? undefined : 'Travel guides'}>
      {!index && !policy && <Local.p>Written by <Local.a href="/about">Royal Yatri</Local.a></Local.p>}
      <div className="travel-masthead-actions"><Local.a className="button button-dark" href="/contact">
        {policy ? 'Contact Royal Yatri' : 'Plan a trip'}
      </Local.a></div>
    </PageMasthead>
    {!index && <section className="section seo-content-section">
      <div className="seo-highlight-grid">
        {page.sections.map(([title, text]) => <article className="seo-highlight-card" key={title}>
          <Local.h2>{title}</Local.h2><Local.p>{text}</Local.p>
        </article>)}
      </div>
    </section>}
    {page.sources?.length > 0 && <section className="section travel-links-section">
      <Local.h2>Official sources</Local.h2>
      <div className="travel-links">
        {page.sources.map(([label, source]) => <Local.a key={source} href={source}>{label}</Local.a>)}
      </div>
    </section>}
    <section className="section travel-links-section">
      {!index && <Local.h2>{policy ? 'Related information' : 'Related destinations and tours'}</Local.h2>}
      <div className="travel-links">
        {links.map(([path, title]) => <Local.a key={path} href={path}><Local.strong>{title}</Local.strong></Local.a>)}
      </div>
    </section>
    {stories.length > 0 && <section className="section travel-links-section">
      <Local.h2>More travel guides</Local.h2>
      <div className="travel-links">
        {stories.map(({ path, title }) => <Local.a href={path} key={path}><Local.strong lang="en" translate="no">{title}</Local.strong></Local.a>)}
      </div>
    </section>}
  </article>
}
