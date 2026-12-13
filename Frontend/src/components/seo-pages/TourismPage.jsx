import { Local } from '../../i18n/Localized.jsx'
import { supportWhatsAppUrl } from '../../contactDetails.js'
import { getTravelPhotography } from '../../travelPhotography.js'
import { findTravelPage, getLandingAction, travelPages } from '../../seo/travelPages.js'
import { responsiveTourismPhoto, tourismPhotography } from '../../seo/tourismPages.js'
import Breadcrumbs from './Breadcrumbs.jsx'
import { PageContents, PageMasthead } from './PageMasthead.jsx'
import { PhotoCredit, TravelGallery } from './TravelPhoto.jsx'
import { TourGrid } from '../TravelSite.jsx'
import InternationalToursNotice from '../InternationalToursNotice.jsx'

const byKind = (kind) => travelPages.filter((page) => page.kind === kind)
const packageTitle = 'Suggested tour packages'
const relatedTitle = 'Related destinations and guides'

function tourismCards(page) {
  if (page.directoryGroup === 'india') {
    const states = byKind('state').sort((first, second) => first.breadcrumbLabel.localeCompare(second.breadcrumbLabel))
    return [['states', 'Top states and union territories', states],
      ['seasons', 'Where to go by month and season', byKind('season')]]
  }
  if (page.directoryGroup === 'temple') return [['temple-guides', 'Temple guides', byKind('temple')]]
  if (page.directoryGroup === 'jyotirlinga') return [['jyotirlingas', 'The twelve Jyotirlingas', byKind('jyotirlinga')]]
  if (page.directoryGroup === 'destination') return [['pilgrimage-destinations', 'Explore the pilgrimage destinations', byKind('destination')]]
  return []
}

function CardPhoto({ photo }) {
  if (!photo) return <Local.span className="tourism-card-placeholder" aria-hidden="true" />
  const image = responsiveTourismPhoto(photo, true)
  return <Local.img src={image.src} srcSet={image.srcSet} sizes={image.sizes} alt={image.alt}
    width={image.width} height={image.height} loading="lazy" decoding="async" />
}

function TourismCards({ id, title, pages, photos = false, stateLabels = false }) {
  if (!pages.length) return null
  const cards = pages.map((entry) => ({ entry, photo: photos && (entry.tourism
    ? tourismPhotography(entry, getTravelPhotography).hero : getTravelPhotography(entry.path).hero) }))
  const credits = [...new Map(cards.filter(({ photo }) => photo?.credit).map(({ photo }) => [photo.credit.source, photo])).values()]
  return (
    <Local.section className="section tourism-card-section" id={id} aria-labelledby={id + '-heading'}>
      <Local.div className="section-heading"><Local.h2 id={id + '-heading'}>{title}</Local.h2></Local.div>
      <Local.div className="tourism-card-grid">
        {cards.map(({ entry, photo }) => (
            <Local.a className="tourism-card" href={entry.path} key={entry.path}>
              {photos && <CardPhoto photo={photo} />}
              <Local.div className="tourism-card-content">
                <Local.h3>{stateLabels ? entry.breadcrumbLabel ?? entry.title : entry.title}</Local.h3>
                <Local.p>{entry.description}</Local.p>
              </Local.div>
            </Local.a>
        ))}
      </Local.div>
      {credits.length > 0 && <Local.details className="tourism-photo-credits">
        <Local.summary>Photo credits</Local.summary>
        <Local.ul>{credits.map(({ caption, credit }) => <Local.li key={credit.source}>
          <Local.span>{caption}</Local.span>{' · '}<PhotoCredit credit={credit} />
        </Local.li>)}</Local.ul>
      </Local.details>}
    </Local.section>
  )
}

function resolveLinks(paths) {
  return [...new Map(paths.map(findTravelPage).filter(Boolean).map((page) => [page.path, page])).values()]
}

export default function TourismPage({ page, tours = [], error, loading }) {
  const { hero, gallery } = tourismPhotography(page, getTravelPhotography)
  const action = getLandingAction(page)
  const whatsapp = supportWhatsAppUrl + '?text=' + encodeURIComponent('Hello Royal Yatri, I would like help planning: ' + page.title)
  const groups = tourismCards(page).filter(([, , entries]) => entries.length)
  const packages = resolveLinks(page.packages)
  const related = resolveLinks(page.links).filter((entry) => !packages.includes(entry))
  const collection = page.kind === 'tour-collection'
  const international = page.parentPath === '/international-tours'
  const enquiryLabel = international ? 'Register your interest' : action.label
  const liveTours = page.catalogueIds?.length ? tours.filter(({ id }) => page.catalogueIds.includes(id)) : []
  const contents = [
    ...groups.map(([id, title]) => [id, title]),
    ['trip-guide', page.kind === 'package' || collection ? 'Trip planning' : 'Travel guide'],
    ...(page.itinerary?.length ? [['itinerary', 'Suggested itinerary']] : []),
    ...(page.catalogueIds?.length ? [['live-tour-rates', 'Live catalogue rates']] : []),
    ...(packages.length ? [['suggested-packages', packageTitle]] : []),
    ...(page.faqs?.length ? [['visitor-questions', 'FAQs']] : []),
    ...(related.length ? [['related-places', relatedTitle]] : []),
  ]
  return (
    <Local.div className={'tourism-page' + (hero ? '' : ' tourism-page-text-hero')}>
      <Breadcrumbs page={page} />
      <PageMasthead title={page.title} intro={page.intro} photo={hero} variant="tourism">
        <Local.div className="travel-masthead-actions">
          <Local.a className="button button-dark" href={action.href}>{page.requestLabel || collection ? enquiryLabel : 'Plan your trip'}</Local.a>
          <Local.a className="button button-ghost" href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp enquiry</Local.a>
        </Local.div>
      </PageMasthead>
      <PageContents links={contents} />
      {international && <Local.div className="section"><InternationalToursNotice /></Local.div>}
      {groups.map(([id, title, entries]) => <TourismCards key={id} id={id} title={title} pages={entries} photos={id !== 'seasons'} stateLabels={id === 'states'} />)}
      <Local.section id="trip-guide" className="section tourism-prose" aria-label="Trip guide">
        {page.sections.map(([heading, copy]) => (
          <Local.article key={heading}>
            <Local.h2>{heading}</Local.h2>
            {copy.split('\n\n').map((paragraph) => <Local.p key={paragraph}>{paragraph}</Local.p>)}
          </Local.article>
        ))}
      </Local.section>
      {page.itinerary?.length > 0 && (
        <Local.section id="itinerary" className="section tourism-itinerary">
          <Local.h2>{collection ? 'Compare suggested itineraries' : 'Suggested road itinerary'}</Local.h2>
          <Local.ol className="planning-detail-grid">
            {page.itinerary.map(([title, copy]) => <Local.li key={title}><Local.h3>{title}</Local.h3><Local.p>{copy}</Local.p></Local.li>)}
          </Local.ol>
        </Local.section>
      )}
      {page.catalogueIds?.length > 0 && <Local.section id="live-tour-rates" className="section tourism-rates">
        <Local.div className="section-heading">
          <Local.div><Local.h2>Live catalogue rates</Local.h2>
            <Local.p>These indicative rates apply to the listed routes. Request a quote for your travel dates, group size and preferred hotels.</Local.p></Local.div>
        </Local.div>
        <TourGrid tours={liveTours} loading={loading} error={error} showLiveDetails={false} showPrices />
      </Local.section>}
      <TravelGallery photos={gallery} title="Travel photography" />
      <TourismCards id="suggested-packages" title={packageTitle} pages={packages} photos />
      {page.faqs?.length > 0 && (
        <Local.section id="visitor-questions" className="section tourism-questions">
          <Local.h2>Frequently asked questions</Local.h2>
          {page.faqs.map(([question, answer]) => <Local.details key={question} open={page.faqs.length === 1}>
            <Local.summary>{question}</Local.summary>
            <Local.p>{answer}</Local.p>
          </Local.details>)}
        </Local.section>
      )}
      <TourismCards id="related-places" title={relatedTitle} pages={related} />
      {page.sources?.length > 0 && (
        <Local.section className="section tourism-sources">
          <Local.h2>Official information and visitor updates</Local.h2>
          <Local.ul>{page.sources.map(([label, url]) => <Local.li key={url}><Local.a href={url}>{label}</Local.a></Local.li>)}</Local.ul>
        </Local.section>
      )}
      <Local.aside className="planning-enquiry-note">
        <Local.div><Local.h2>Plan your trip with Royal Yatri</Local.h2><Local.p>Share your dates, group size and the stops you want to visit for a tailored itinerary.</Local.p></Local.div>
        <Local.a className="button button-light" href={action.href}>{page.requestLabel || collection ? enquiryLabel : 'Request a quote'}</Local.a>
      </Local.aside>
      <Local.a className="tourism-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp enquiry</Local.a>
    </Local.div>
  )
}
