import { Local, useLocalization } from '../../i18n/Localized.jsx'
import { localizedTour } from '../../i18n/catalogueTranslations.js'
import Breadcrumbs from './Breadcrumbs.jsx'
import { useMemo, useState } from 'react'
import {
  destinationCityPages,
  destinationRegionPath,
  destinationRegions,
  destinationStatePages,
  featuredDestinationPaths,
} from '../../seo/destinationDirectory.js'
import { findTravelPage, getLandingAction } from '../../seo/travelPages.js'
import { getTravelPhotography } from '../../travelPhotography.js'
import Search from 'lucide-react/icons/search'
import { PageContents, PageMasthead } from './PageMasthead.jsx'
import { TravelGallery } from './TravelPhoto.jsx'

const directoryContents = [
  ['destination-finder', 'Find a destination'],
  ['regions', 'Regions'],
  ['popular-destinations', 'Popular destinations'],
  ['states', 'States'],
  ['destination-tours', 'Tour packages'],
]

function DestinationCard({ page, label }) {
  const { hero } = getTravelPhotography(page.path)
  return (
    <Local.a className="destination-directory-card" href={page.path}>
      {hero && <Local.img className="destination-directory-card-image" src={hero.src} alt={hero.alt} loading="lazy" />}
      <Local.span className="destination-directory-card-copy">
        <Local.span className="eyebrow">{label}</Local.span>
        <Local.strong>{page.breadcrumbLabel ?? page.title}</Local.strong>
        <Local.span>{page.description}</Local.span>
      </Local.span>
    </Local.a>
  )
}

function RegionCard({ region }) {
  const states = destinationStatePages.filter(({ parentPath }) => parentPath === destinationRegionPath(region))
  const path = destinationRegionPath(region)
  const { hero } = getTravelPhotography(path)
  return (
    <Local.a className="destination-region-card" href={path}>
      {hero && <Local.img src={hero.src} alt={hero.alt} loading="lazy" />}
      <Local.span className="destination-region-card-copy">
        <Local.strong>{region.name}</Local.strong>
        <Local.span>{states.length} state travel guides</Local.span>
      </Local.span>
    </Local.a>
  )
}

export default function DestinationDirectoryPage({ page, tours, error, loading }) {
  const [query, setQuery] = useState('')
  const { language, t } = useLocalization()
  const visibleTours = tours.flatMap((tour) => {
    const copy = localizedTour(tour, language)
    return copy ? [{ ...tour, ...copy }] : []
  }).slice(0, 4)
  const action = getLandingAction(page)
  const { hero, gallery } = getTravelPhotography(page.path)
  const searchResults = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    if (!term) return []
    return [...destinationStatePages, ...destinationCityPages]
      .filter((destination) => [destination.title, t(destination.title), destination.description, destination.intro]
        .join(' ').toLocaleLowerCase().includes(term))
      .slice(0, 12)
  }, [query, t])
  const featuredDestinations = featuredDestinationPaths
    .map(findTravelPage)
    .filter(Boolean)

  return (
    <Local.article className="destination-directory">
      <Breadcrumbs page={page} />

      <PageMasthead label="Destination directory" title={page.title} intro={page.intro} photo={hero} variant="directory">
        <Local.div className="travel-masthead-actions">
          <Local.a className="button button-dark" href="#destination-finder">Find a destination</Local.a>
          <Local.a className="button button-ghost" href="/hotels-in-india">Hotels and stays</Local.a>
          <Local.a className="button button-ghost" href={action.href}>{action.label}</Local.a>
        </Local.div>
      </PageMasthead>
      <PageContents links={directoryContents} />

      <Local.section className="section directory-search-section" id="destination-finder">
        <Local.div className="directory-search-form">
          <Local.label htmlFor="destination-search">Search India destinations</Local.label>
          <Local.div className="directory-search-field">
            <Search size={20} aria-hidden="true" />
            <Local.input id="destination-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder="Try Jaipur or Kerala" autoComplete="off" />
          </Local.div>
        </Local.div>
        {query.trim() && (
          <Local.div className="directory-search-results" aria-live="polite">
            {searchResults.length
              ? searchResults.map((result) => <Local.a key={result.path} href={result.path}>{result.title}</Local.a>)
              : <Local.p>No matching destination found. Try a state or city name.</Local.p>}
          </Local.div>
        )}
      </Local.section>

      <Local.section className="section directory-region-section" id="regions">
        <Local.div className="section-heading">
          <Local.div><Local.h2>Explore by region</Local.h2></Local.div>
        </Local.div>
        <Local.div className="destination-region-grid">
          {destinationRegions.map((region) => <RegionCard key={region.slug} region={region} />)}
        </Local.div>
      </Local.section>

      <Local.section className="section directory-featured-section" id="popular-destinations">
        <Local.div className="section-heading">
          <Local.div><Local.h2>Popular destinations</Local.h2>
            <Local.p>A curated starting list from the destination guides; use the search or regional pages to explore further.</Local.p></Local.div>
        </Local.div>
        <Local.div className="destination-directory-grid">
          {featuredDestinations.map((destination) => <DestinationCard key={destination.path} page={destination} label="DESTINATION GUIDE" />)}
        </Local.div>
      </Local.section>

      <TravelGallery photos={gallery} title="Choose the landscape for your next trip"
        copy="Backwaters, coastal towns and hill country suit different kinds of days. Start with one setting and see which nearby places you can comfortably connect." />

      <Local.section className="section directory-state-section" id="states">
        <Local.div className="section-heading">
          <Local.div><Local.h2>Explore by state</Local.h2>
            <Local.p>Open a state guide for places, seasons, gateways and route ideas.</Local.p></Local.div>
        </Local.div>
        {destinationRegions.map((region) => {
          const states = destinationStatePages.filter(({ parentPath }) => parentPath === destinationRegionPath(region))
          return (
            <Local.section className="directory-state-group" key={region.slug}>
              <Local.h3><Local.a href={destinationRegionPath(region)}>{region.name}</Local.a></Local.h3>
              <Local.div className="directory-state-links">
                {states.map((state) => <Local.a href={state.path} key={state.path}>{state.breadcrumbLabel ?? state.title}</Local.a>)}
              </Local.div>
            </Local.section>
          )
        })}
      </Local.section>

      <Local.section className="section directory-packages-section" id="destination-tours">
        <Local.div className="section-heading">
          <Local.div><Local.h2>India tour packages</Local.h2>
            <Local.p>Browse the current tour catalogue and confirm dates and inclusions before booking.</Local.p></Local.div>
        </Local.div>
        {loading && <Local.p className="api-state">Finding current tour listings...</Local.p>}
        {error && <Local.p className="api-state api-error">{error}</Local.p>}
        {!loading && !error && visibleTours.length > 0 && (
          <Local.div className="directory-package-grid">
            {visibleTours.map((tour) => (
              <Local.a className="directory-package-card" href={'/contact?' + new URLSearchParams({ tour: tour.name, package: tour.id })} key={tour.id}>
                <span>{tour.region}</span>
                <strong>{tour.name}</strong>
                <p>{tour.summary}</p>
                <span>{tour.duration}</span>
              </Local.a>
            ))}
          </Local.div>
        )}
        {!loading && !error && visibleTours.length === 0 && (
          <Local.p className="api-state">No published tour listings are available right now. You can still enquire about a route.</Local.p>
        )}
      </Local.section>

      <Local.section className="section directory-inspiration-section">
        <Local.div className="section-heading">
          <Local.div><Local.h2>Choose a travel style</Local.h2></Local.div>
        </Local.div>
        <Local.div className="destination-directory-grid">
          {[
            ['/destinations-in-india/rajasthan/heritage-places', 'Heritage and historic cities'],
            ['/destinations-in-india/kerala/beach-holidays', 'Coast and backwaters'],
            ['/destinations-in-india/himachal-pradesh/hill-stations', 'Mountain and hill escapes'],
            ['/destinations-in-india/madhya-pradesh/wildlife-safaris', 'Wildlife and nature'],
          ].map(([path, label]) => {
            const linkedPage = findTravelPage(path)
            return linkedPage && <DestinationCard key={path} page={linkedPage} label={label.toUpperCase()} />
          })}
        </Local.div>
      </Local.section>

      <Local.section className="section directory-cta-section">
        <Local.div><Local.h2>Need help connecting the route?</Local.h2>
          <Local.p>Share your dates, starting city and interests. The team can help you compare a realistic route and current service details.</Local.p>
        </Local.div>
        <Local.a className="button button-light" href={action.href}>{action.label}</Local.a>
      </Local.section>

    </Local.article>
  )
}
