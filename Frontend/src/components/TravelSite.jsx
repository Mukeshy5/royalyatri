import { Local, useLocalization } from '../i18n/Localized.jsx'
import React from 'react'
import BadgeCheck from 'lucide-react/icons/badge-check'
import CalendarDays from 'lucide-react/icons/calendar-days'
import ChevronRight from 'lucide-react/icons/chevron-right'
import Compass from 'lucide-react/icons/compass'
import Headphones from 'lucide-react/icons/headphones'
import MapPin from 'lucide-react/icons/map-pin'
import Plane from 'lucide-react/icons/plane'
import Search from 'lucide-react/icons/search'
import ShieldCheck from 'lucide-react/icons/shield-check'
import Sparkles from 'lucide-react/icons/sparkles'
import Users from 'lucide-react/icons/users'
import {
  companyAddress, founderName, supportEmail, supportEmailUrl, supportPhoneNumber, supportPhoneUrl, supportWhatsAppUrl,
} from '../contactDetails.js'
import { fetchIndicativePrice, submitEnquiry } from '../services/api.js'
import { analyticsAllowed, analyticsConfigured, setAnalyticsAllowed, trackLead } from '../services/analytics.js'
import { planningFaqs } from '../seo/planningFaqs.js'
import { CurrencySelector, LanguageButton, PriceNote, money, usePricing } from '../i18n/VisitorPreferences.jsx'
import LocalHome from '../i18n/LocalHome.jsx'
import { localizedTour } from '../i18n/catalogueTranslations.js'
import { cleanLink } from '../i18n/publication.js'
import { hotelBookingPath, hotelDetailPath, hotelMarkets } from '../seo/hotelPages.js'
import { destinationRegionPath, destinationRegions } from '../seo/destinationDirectory.js'
import HomeSupport from './HomeSupport.jsx'
import HomeHeroPhoto from './HomeHeroPhoto.jsx'
import InternationalToursNotice from './InternationalToursNotice.jsx'
import SeoCategoryContent from './seo-pages/SeoCategoryContent.jsx'
import DestinationMenu from './layout/DestinationMenu.jsx'
import IndiaMenu from './layout/IndiaMenu.jsx'
import useScrollReveal from './layout/useScrollReveal.js'
import Breadcrumbs from './seo-pages/Breadcrumbs.jsx'
import { PageContents, PageMasthead } from './seo-pages/PageMasthead.jsx'
import TourPackageMenu from './layout/TourPackageMenu.jsx'
import { PhotoCaption, TravelGallery, TravelPhoto } from './seo-pages/TravelPhoto.jsx'
import { featuredTourPackages } from '../seo/featuredTourPackages.js'
import { getAssetForLabel, getAssetFromFolder, getBrandLogoUrl } from '../assetLibrary.js'
import { getTravelPhotography } from '../travelPhotography.js'
import {
  findTravelPage,
  internationalDestinations,
  internationalPath,
  onlinePaymentPath,
  packagesPath,
  priorityTourPackagePages,
  travelPages,
} from '../seo/travelPages.js'

const currentYear = new Date().getFullYear()
const earliestTravelDate = new Date().toISOString().slice(0, 10)
const brandImage = getBrandLogoUrl()

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Packages', href: packagesPath },
  { label: 'Destinations', href: '/destinations-in-india' },
  { label: 'India Trip', href: '/india' },
  { label: 'Services', href: '/#travel-services' },
  { label: 'About us', href: '/about' },
]

const destinations = [
  { name: 'Rajasthan', detail: 'Palace cities and desert skies', href: '/destinations-in-india/rajasthan' },
  { name: 'Himachal Pradesh', detail: 'Hill towns and forested valleys', href: '/destinations-in-india/himachal-pradesh' },
  { name: 'Kerala', detail: 'Backwaters and quiet houseboats', href: '/destinations/kerala' },
  { name: 'Goa', detail: 'Palm-lined shores and beach towns', href: '/destinations/goa' },
  { name: 'Kashmir', detail: 'Alpine lakes and mountain valleys', href: '/destinations/kashmir' },
]

const bookingCategories = [
  { id: 'tours', label: 'Tours & packages', icon: Compass },
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'hotels', label: 'Hotels', icon: Sparkles },
  { id: 'holidays', label: 'Holiday packages', icon: MapPin },
]

function imageUrl(id, width = 900) {
  if (!id) return getAssetFromFolder('destinations-in-india/rajasthan')
  if (id.startsWith('/') || id.startsWith('http') || id.startsWith('data:')) return id
  return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + width + '&q=85'
}

function Arrow({ diagonal = false }) {
  return <Local.span aria-hidden="true">{diagonal ? '\u2197' : '\u2192'}</Local.span>
}

function Header({ pathname }) {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [activePanel, setActivePanel] = React.useState(null)

  return (
    <Local.header className="site-header">
      <Local.a className="brand" href="/" aria-label="Royal Yatri home">
        <Local.img className="brand-logo" src={brandImage} width={360} height={120} alt="Royal Yatri" />
      </Local.a>
      <Local.button
        type="button"
        className="menu-toggle"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
        onClick={() => {
          setMenuOpen((open) => !open)
          setActivePanel(null)
        }}
      >
        <Local.span aria-hidden="true" />
        <Local.span aria-hidden="true" />
      </Local.button>
      <Local.nav id="main-navigation" className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        {navItems.map(({ label, href, highlighted }) => {
          if (href === packagesPath) return (
            <TourPackageMenu key={href} label={label} pathname={pathname} activePanel={activePanel} setActivePanel={setActivePanel} />
          )
          if (href === '/destinations-in-india') return (
            <DestinationMenu key={href} label={label} pathname={pathname} activePanel={activePanel} setActivePanel={setActivePanel} />
          )
          if (href === '/india') return (
            <IndiaMenu key={href} label={label} pathname={pathname} activePanel={activePanel} setActivePanel={setActivePanel} />
          )
          return (
            <Local.a key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
              className={highlighted ? 'button button-dark nav-cta' : undefined}
            >
              {label}
            </Local.a>
          )
        })}
      </Local.nav>
      <Local.div className="header-actions">
        <LanguageButton />
        <Local.a className="button button-dark header-booking" href="#enquiry" onClick={() => {
          setMenuOpen(false)
          setActivePanel(null)
        }}>Plan Your Trip</Local.a>
      </Local.div>
    </Local.header>
  )
}

function Footer() {
  const [analyticsConsent, setAnalyticsConsent] = React.useState(() => analyticsConfigured && analyticsAllowed())

  return (
    <Local.footer className="site-footer">
      <Local.div className="footer-main">
        <Local.div className="footer-about">
          <Local.a className="brand brand-footer" href="/"><Local.img className="brand-logo" src={brandImage} width={360} height={120} alt="Royal Yatri" /></Local.a>
          <Local.p>Private tours, family holidays and tailor-made journeys through India.</Local.p>
          <p className="footer-founder"><Local.span>Founded by</Local.span> <a href="/about#founder">{founderName}</a></p>
          <HomeSupport />
        </Local.div>
        <Local.div className="footer-column">
          <Local.h3>Explore</Local.h3>
          <Local.a href="/destinations-in-india">Destinations</Local.a>
          <Local.a href="/places-to-visit-in-india">India by state and season</Local.a>
          <Local.a href="/pilgrimage-places-in-india">Pilgrimage in India</Local.a>
          <Local.a href={packagesPath}>India tour packages</Local.a>
          <Local.a href={internationalPath}>International tours</Local.a>
          <Local.a href="/buddhist-tours-in-india">Buddhist tours</Local.a>
          <Local.a href="/india">Explore India</Local.a>
          <Local.a href="/travel-guides">Travel guides</Local.a>
          <Local.a href="/about">Our story</Local.a>
        </Local.div>
        <Local.div className="footer-column">
          <Local.h3>Trip services</Local.h3>
          <Local.a href="/family-tour-packages-india">Family holidays</Local.a>
          <Local.a href="/packages/category/luxury">Luxury escapes</Local.a>
          <Local.a href="/hotel-booking-india">Hotels and stays</Local.a>
          <Local.a href="/taxi-booking-india">Taxi and transfers</Local.a>
          <Local.a href="/customized-tour-packages">Custom itineraries</Local.a>
          <Local.a href={onlinePaymentPath}>Online payment</Local.a>
        </Local.div>
        <Local.div className="footer-column">
          <Local.h3>Contact</Local.h3>
          <Local.a href="/contact">Plan Your Trip</Local.a>
          <Local.a href={supportEmailUrl}>{supportEmail}</Local.a>
          <Local.a href={supportPhoneUrl}>Phone {supportPhoneNumber}</Local.a>
          <Local.a href={supportWhatsAppUrl} target="_blank" rel="noopener noreferrer">WhatsApp {supportPhoneNumber}</Local.a>
          <address>{companyAddress}</address>
        </Local.div>
      </Local.div>
      <Local.div className="footer-bottom">
        <Local.span>&copy; {currentYear} Royal Yatri.</Local.span>
        <Local.div>
          <LanguageButton /><Local.a href="/faq">FAQs</Local.a><Local.a href="/contact">Get in touch</Local.a>
          <Local.a href="/privacy-policy">Privacy policy</Local.a>
          <Local.a href="/terms-and-conditions">Terms and conditions</Local.a>
          <Local.a href="/booking-and-cancellation-policy">Booking and cancellation policy</Local.a>
          {analyticsConfigured && <Local.label className="footer-analytics">
            <input type="checkbox" checked={analyticsConsent} onChange={(event) => {
              const allowed = event.target.checked
              setAnalyticsConsent(allowed)
              setAnalyticsAllowed(allowed)
            }} /> Optional analytics
          </Local.label>}
        </Local.div>
      </Local.div>
    </Local.footer>
  )
}

export function SiteLayout({ pathname, apiUrl, children }) {
  const mainRef = React.useRef(null)
  useScrollReveal(mainRef, pathname)

  React.useEffect(() => {
    // The new DOM and web fonts can move the target after the initial browser jump.
    const { hash } = window.location
    if (hash !== '#founder' && hash !== '#enquiry') return
    const target = document.getElementById(hash.slice(1))
    document.fonts.ready.then(() => {
      if (target?.isConnected && window.location.hash === hash) target.scrollIntoView({ behavior: 'instant' })
    })
  }, [pathname])

  React.useEffect(() => {
    const main = mainRef.current
    const enquiry = main.querySelector('#enquiry')
    if (!enquiry || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(([entry]) => {
      main.classList.toggle('enquiry-in-view', entry.isIntersecting)
    })
    observer.observe(enquiry)
    return () => observer.disconnect()
  }, [pathname])

  return (
    <>
      <Local.a className="skip-link" href="#main-content">Skip to content</Local.a>
      <Header key={pathname} pathname={pathname} />
      <Local.main id="main-content" ref={mainRef} tabIndex={-1}>
        <Local.div className="route-page-enter" key={pathname}>
          {children}
          {pathname !== '/contact' && <TripEnquiry apiUrl={apiUrl} />}
        </Local.div>
      </Local.main>
      <Footer />
    </>
  )
}

function SectionHeading({ eyebrow, title, copy, link, href }) {
  return (
    <Local.div className="section-heading">
      <Local.div>
        {eyebrow && <Local.span className="eyebrow">{eyebrow}</Local.span>}
        <Local.h2>{title}</Local.h2>
        {copy && <Local.p>{copy}</Local.p>}
      </Local.div>
      {link && <Local.a className="text-link" href={href}>{link}</Local.a>}
    </Local.div>
  )
}

function DestinationCard({ place, index }) {
  const { hero } = getTravelPhotography(place.href)
  return (
    <Local.a className={'destination-card destination-card-' + (index + 1)} href={place.href}>
      <Local.img src={hero.src} alt={hero.alt} loading="lazy" />
      <Local.span className="destination-overlay">
        <Local.span className="destination-copy"><Local.strong>{place.name}</Local.strong><Local.span>{place.detail}</Local.span></Local.span>
        <Local.span className="round-arrow"><Arrow diagonal /></Local.span>
      </Local.span>
    </Local.a>
  )
}

function PackageCard({ tour, showLiveDetails, showPrices }) {
  const { language, t } = useLocalization()
  const { name, tag, region, duration, summary } = localizedTour(tour, language) ?? tour
  const enquiryHref = '/contact?' + new URLSearchParams({ tour: name, package: tour.id })
  const tourImage = getAssetForLabel(tour.name + ' ' + tour.region) || imageUrl(tour.image, 780)
  return (
    <Local.article className="tour-card">
      <Local.a className="tour-image" href={enquiryHref} aria-label={t('Request a quote') + ' · ' + name}>
        <img src={tourImage} alt={name} loading="lazy" />
        {tag && <span className="tour-tag">{tag}</span>}
        <Local.span className="tour-image-arrow"><Arrow diagonal /></Local.span>
      </Local.a>
      <Local.div className="tour-card-body">
        {showLiveDetails && <Local.div className="tour-meta"><Local.span className="tour-rating">&#9733; {tour.rating}</Local.span></Local.div>}
        <h3><Local.a href={enquiryHref} translate="no">{name}</Local.a></h3>
        <dl className="tour-card-details">
          <Local.div><Local.dt>Route</Local.dt><dd>{region}</dd></Local.div>
          <Local.div><Local.dt>Trip length</Local.dt><dd>{duration}</dd></Local.div>
        </dl>
        {summary && <p>{summary}</p>}
        {showPrices && Number.isFinite(tour.price) && tour.price > 0 && <Local.p className="tour-catalogue-price">
          <Local.span>Indicative price from</Local.span>{' '}<strong>{money(tour.price, 'INR', language)}</strong>
        </Local.p>}
        <Local.div className="tour-card-bottom">
          <Local.a className="text-link" href={enquiryHref}>Request a quote</Local.a>
        </Local.div>
      </Local.div>
    </Local.article>
  )
}

export function TourGrid({ tours, error, loading, limit, showLiveDetails = true, showPrices = false }) {
  const { language } = useLocalization()
  const available = tours.filter((tour) => localizedTour(tour, language))
  if (loading) return <Local.p className="api-state" role="status">Finding journeys for you…</Local.p>
  if (error) return <Local.p className="api-state api-error" role="status">{error}</Local.p>
  if (!available.length) return <Local.p className="api-state">New journeys are being added. Please check back soon.</Local.p>

  return (
    <Local.div className="tour-grid">
      {available.slice(0, limit ?? available.length).map((tour) => (
        <PackageCard key={tour.id} tour={tour} showLiveDetails={showLiveDetails} showPrices={showPrices} />
      ))}
    </Local.div>
  )
}

function SearchBar() {
  const [category, setCategory] = React.useState('tours')
  const [destination, setDestination] = React.useState('')
  const [hotelMarket, setHotelMarket] = React.useState('')
  const [date, setDate] = React.useState('')
  const [travellers, setTravellers] = React.useState('2')

  function searchTrips(event) {
    event.preventDefault()
    if (category === 'hotels') {
      const hotelPath = hotelMarket ? '/hotels-in-' + hotelMarket : hotelBookingPath
      window.location.assign(cleanLink(hotelPath + '#hotel-enquiry'))
      return
    }
    const params = new URLSearchParams()
    if (destination) params.set('destination', destination)
    if (date) params.set('date', date)
    params.set('travellers', travellers)

    if (category === 'flights') {
      params.set('request', 'Flight planning assistance')
      window.location.assign('/contact?' + params.toString())
      return
    }

    window.location.assign(packagesPath + '?' + params.toString())
  }

  return (
    <Local.div className="search-panel">
      <Local.div className="booking-tabs" role="group" aria-label="What are you planning?">
        {bookingCategories.map(({ id, label, icon: Icon }) => (
          <Local.button
            key={id}
            className={category === id ? 'booking-tab is-active' : 'booking-tab'}
            type="button"
            aria-pressed={category === id}
            onClick={() => setCategory(id)}
          >
            <Icon size={17} aria-hidden="true" /> {label}
          </Local.button>
        ))}
      </Local.div>
      <Local.form className="search-bar" id="booking-search" aria-label="Trip search" onSubmit={searchTrips}>
        <Local.label className="search-field">
          <Local.span><MapPin size={15} aria-hidden="true" /> Destination</Local.span>
          {category === 'hotels' ? <Local.select name="market" value={hotelMarket} onChange={(event) => setHotelMarket(event.target.value)} required>
            <Local.option value="" disabled>Where would you like to stay?</Local.option>
            {hotelMarkets.map(({ market, name }) => <Local.option key={market} value={market}>{name}</Local.option>)}
          </Local.select> : <Local.select name="destination" value={destination} onChange={(event) => setDestination(event.target.value)} required>
            <Local.option value="" disabled>Where would you like to go?</Local.option>
            {destinations.map(({ name }) => <Local.option key={name} value={name}>{name}</Local.option>)}
          </Local.select>}
        </Local.label>
        <Local.label className="search-field">
          <Local.span><CalendarDays size={15} aria-hidden="true" /> {category === 'hotels' ? 'Travel dates' : 'Travel date'}</Local.span>
          {category === 'hotels' ? <Local.span>Choose dates in hotel search</Local.span> :
            <Local.input type="date" name="date" min={earliestTravelDate} value={date} onChange={(event) => setDate(event.target.value)} />}
        </Local.label>
        <Local.label className="search-field">
          <Local.span><Users size={15} aria-hidden="true" /> {category === 'hotels' ? 'Guests' : 'Travellers'}</Local.span>
          <Local.select name="travellers" value={travellers} onChange={(event) => setTravellers(event.target.value)}>
            <Local.option value="1">1 traveller</Local.option>
            <Local.option value="2">2 travellers</Local.option>
            <Local.option value="3">3 travellers</Local.option>
            <Local.option value="4">4 travellers</Local.option>
              <Local.option value="5">{category === 'hotels' ? '5 travellers' : '5+ travellers'}</Local.option>
          </Local.select>
        </Local.label>
        <Local.button className="button button-orange search-submit" type="submit">
          <Search size={18} aria-hidden="true" /> Search
        </Local.button>
      </Local.form>
    </Local.div>
  )
}

function PhotoCredit({ credit, className }) {
  if (!credit) return null
  return (
    <Local.p className={className}>
      <Local.a href={credit.source}>{credit.author}</Local.a> <Local.span aria-hidden="true">&middot;</Local.span> <Local.a href={credit.licenseUrl}>{credit.license}</Local.a>
    </Local.p>
  )
}

function FeaturedPackageCards() {
  return (
    <Local.div className="featured-tour-grid">
      {featuredTourPackages.map((tour) => {
        const { hero } = getTravelPhotography(tour.path)
        return (
          <Local.article className="featured-tour-card" key={tour.path}>
            <Local.a href={tour.path} className="featured-tour-link">
              <Local.div className="featured-tour-media">
                <Local.img src={hero?.src ?? (
                  tour.heroImage === '/logo.webp' || tour.heroImage === '/logo.png'
                    ? getBrandLogoUrl()
                    : tour.heroImage
                )} alt={hero?.alt ?? tour.heroAlt} loading="lazy" />
                <Local.span className="featured-tour-duration">{tour.itinerary.length} days</Local.span>
              </Local.div>
              <Local.div className="featured-tour-copy">
                <Local.div><Local.h3>{tour.menuLabel}</Local.h3><Local.p>{tour.route}</Local.p></Local.div>
              </Local.div>
            </Local.a>
            <PhotoCredit credit={hero ? hero.credit : tour.heroCredit} className="featured-tour-credit" />
          </Local.article>
        )
      })}
    </Local.div>
  )
}

const travelExperiences = [
  { title: 'Mountain adventures', copy: 'Follow highland trails, hill towns and open Himalayan skies.', image: getAssetFromFolder('india/adventure-activities-india'), href: '/adventure-tours-india' },
  { title: 'Coastal slow living', copy: 'Trade the clock for warm water, local food and easy-going shores.', image: getAssetFromFolder('destinations-in-india/goa'), href: '/destinations/goa' },
  { title: 'A touch of royal', copy: 'Take the long way through Rajasthan’s forts, palaces and old cities.', image: getAssetFromFolder('tour-packages/rajasthan-tour'), href: '/destinations-in-india/rajasthan' },
]

const seasonalJourneys = [
  { title: 'Himalayan hideaways', season: 'For crisp mountain air', image: getAssetFromFolder('destinations-in-india/himachal-pradesh'), destination: 'Himachal Pradesh' },
  { title: 'Kerala, by water', season: 'For slower days', image: getAssetFromFolder('destinations-in-india/kerala'), destination: 'Kerala' },
  { title: 'The Goa coastline', season: 'For sea-side escapes', image: getAssetFromFolder('destinations-in-india/goa'), destination: 'Goa' },
]

const galleryRoutes = ['/destinations/jaipur', '/destinations/kerala', '/destinations/goa',
  '/destinations-in-india/himachal-pradesh', '/destinations/kashmir/srinagar']

const serviceHighlights = [
  { title: 'Family holidays', detail: 'Choose easy outings and comfortable stays with room for downtime together.', href: '/family-tour-packages-india' },
  { title: 'Hotel booking', detail: 'Compare stays by location, room type and the facilities your group needs.', href: '/hotel-booking-india' },
  { title: 'Taxi & transfers', detail: 'Arrange airport pickups and road transfers around your arrival time and luggage.', href: '/taxi-booking-india' },
  { title: 'Sightseeing tours', detail: 'Explore monuments and old neighbourhoods at your pace with a local guide.', href: '/sightseeing-tours-india' },
  { title: 'Custom itineraries', detail: 'Choose the places you want to see and plan how much time to spend at each stop.', href: '/customized-tour-packages' },
  { title: 'Adventure activities', detail: 'Find walks, treks and outdoor activities that fit your group’s experience.', href: '/adventure-tours-india' },
]

function NewsletterSignup({ apiUrl }) {
  const [status, setStatus] = React.useState('idle')
  const [message, setMessage] = React.useState('')

  async function subscribe(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setStatus('submitting')
    setMessage('')

    try {
      await submitEnquiry(apiUrl, {
        name: formData.get('name'),
        email: formData.get('email'),
        message: 'Newsletter subscription request. The traveller explicitly opted in to receive occasional travel updates.',
      })
      setStatus('success')
      setMessage('Thanks — your request has been recorded.')
      form.reset()
    } catch (error) {
      setStatus('error')
      setMessage(error.message || 'We could not reach our travel team. Please try again.')
    }
  }

  return (
    <Local.section className="coastal-newsletter">
      <Local.div className="newsletter-copy">
        <Local.span className="eyebrow">A LITTLE INSPIRATION, NOW AND THEN</Local.span>
        <Local.h2>Good journeys<br /><Local.em>start with a note.</Local.em></Local.h2>
        <Local.p>Request occasional travel inspiration and hear from us about newsletter availability.</Local.p>
        <Local.p className="newsletter-disclosure">Requests are recorded through our enquiry service; there is no automated mailing list yet.</Local.p>
      </Local.div>
      <Local.form className="newsletter-form" onSubmit={subscribe}>
        <Local.label>Your name<Local.input name="name" autoComplete="name" required minLength="2" maxLength="80" placeholder="How should we address you?" /></Local.label>
        <Local.label>Email address<Local.input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" /></Local.label>
        <Local.label className="newsletter-consent"><Local.input name="consent" type="checkbox" required /> <Local.span>I’m happy for Royal Yatri to contact me about travel updates.</Local.span></Local.label>
        {message && <Local.p className={'form-message form-message-' + (status === 'error' ? 'error' : 'success')} role="status">{message}</Local.p>}
        <Local.button className="button button-orange" type="submit" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Sending request…' : 'Request updates'}
        </Local.button>
      </Local.form>
    </Local.section>
  )
}

function HomeFaqSection() {
  return (
    <Local.section className="section coastal-faq" id="faqs">
      <Local.div className="faq-heading">
        <Local.span className="eyebrow">GOOD TO KNOW</Local.span>
        <Local.h2>A few things you might wonder.</Local.h2>
        <Local.p>Need a hand with something else? <Local.a href="/contact">Talk to our travel team.</Local.a></Local.p>
      </Local.div>
      <Local.div className="faq-list">
        {faqs.slice(0, 4).map(([question, answer]) => (
          <Local.details key={question}>
            <Local.summary>{question}<ChevronRight size={18} aria-hidden="true" /></Local.summary>
            <Local.p>{answer}</Local.p>
          </Local.details>
        ))}
      </Local.div>
    </Local.section>
  )
}

export function HomePage({ tours, error, loading, apiUrl = '/api' }) {
  const { language, captureLanguage } = useLocalization()
  const southGoaPhoto = getTravelPhotography('/destinations/goa/south-goa').hero
  const showCataloguePreview = loading || Boolean(error)
  const trustPoints = [
    { icon: ShieldCheck, title: 'Thoughtful planning', copy: 'Trips shaped around what matters to you.' },
    { icon: Headphones, title: 'Real people, here to help', copy: 'Speak directly with our trip-planning team.' },
    { icon: BadgeCheck, title: 'Clear trip details', copy: 'Know what is included before you enquire.' },
    { icon: Sparkles, title: 'Made for discovery', copy: 'Find the places and moments beyond the obvious.' },
  ]

  if ((captureLanguage ?? language) !== 'en') return <LocalHome>
    <section className="section coastal-live-catalogue">
      <SectionHeading title="India tour packages" copy="Browse sample routes and request a quote for your dates." />
      <TourGrid tours={tours} error={error} loading={loading} limit={4} />
    </section>
  </LocalHome>

  return (
    <Local.div className="coastal-home">
      <Local.section className="coastal-hero" aria-labelledby="hero-title">
        <Local.div className="coastal-hero-content">
          <Local.div>
            <Local.p className="eyebrow coastal-hero-kicker">Private, family &amp; custom tours</Local.p>
            <Local.h1 id="hero-title">India, at<br />{' '}<Local.em>your pace.</Local.em></Local.h1>
            <Local.p className="coastal-hero-description">Wake up on Kerala’s backwaters, walk through Rajasthan’s fort cities or make for the Himalayan foothills. Tell us what you want to see and we’ll help you plan a route with time to enjoy each stop.</Local.p>
            <Local.div className="home-hero-actions">
              <Local.a className="button button-light" href={packagesPath}>Explore tour packages</Local.a>
              <Local.a className="button button-ghost" href="/destinations-in-india">Find a destination</Local.a>
            </Local.div>
          </Local.div>
        </Local.div>
        <HomeHeroPhoto />
      </Local.section>

      <HomeSupport floating />

      <Local.section className="search-wrap coastal-search-wrap" aria-label="Find a trip" id="trip-search">
        <SearchBar />
      </Local.section>

      <Local.section className="coastal-trust" aria-label="What to expect" id="why-royal-yatra">
        {trustPoints.map(({ icon: Icon, title, copy }) => (
          <Local.div className="coastal-trust-item" key={title}>
            <Local.span className="coastal-trust-icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></Local.span>
            <Local.span><Local.strong>{title}</Local.strong><Local.small>{copy}</Local.small></Local.span>
          </Local.div>
        ))}
      </Local.section>

      <Local.section className="section coastal-destinations" id="destinations">
        <SectionHeading title="Where would you like to go?"
          copy="From mountain towns to coastal villages, find guides with ideas for what to see and how to get there." link="All destinations" href="/destinations-in-india" />
        <Local.div className="coastal-destination-grid">
          {destinations.map((place) => {
            const { hero } = getTravelPhotography(place.href)
            return (
              <Local.a className="coastal-destination-card" href={place.href} key={place.name}>
                <Local.img src={hero.src} alt={hero.alt} loading="lazy" />
                <Local.span className="coastal-destination-overlay">
                  <Local.strong>{place.name}</Local.strong>
                  <Local.small>{place.detail}</Local.small>
                </Local.span>
              </Local.a>
            )
          })}
        </Local.div>
      </Local.section>

      <Local.section className="section coastal-packages" id="packages">
        <SectionHeading title="Featured tour packages" copy="Compare routes and day-by-day plans before you request a quote." link="All tour packages" href={packagesPath} />
        <FeaturedPackageCards />
      </Local.section>

      <Local.section className="section coastal-live-catalogue">
        <SectionHeading title="Journeys from our catalogue"
          copy={showCataloguePreview
            ? 'Explore sample itineraries and ask our team to confirm current rates and availability.'
            : 'Browse available itineraries, then ask our team about dates and a tailored quote.'}
          link="View all packages" href={packagesPath} />
        <TourGrid tours={tours} error={error} loading={loading} limit={3} showLiveDetails={!showCataloguePreview} />
      </Local.section>

      <Local.section className="section coastal-experiences" id="travel-experiences">
        <SectionHeading title="Travel your way" />
        <Local.div className="coastal-experience-grid">
          {travelExperiences.map((experience) => (
            <Local.a className="coastal-experience-card" href={experience.href} key={experience.title}>
              <Local.img src={imageUrl(experience.image, 880)} alt="" loading="lazy" />
              <Local.span className="coastal-experience-copy"><Local.strong>{experience.title}</Local.strong><Local.span>{experience.copy}</Local.span></Local.span>
            </Local.a>
          ))}
        </Local.div>
      </Local.section>

      <Local.section className="section home-destinations coastal-regions">
        <Local.figure className="home-destination-spotlight">
          <Local.a className="home-destination-photo" href="/destinations/goa/south-goa">
            <Local.img src={southGoaPhoto.src} alt={southGoaPhoto.alt} loading="lazy" />
            <Local.span>{southGoaPhoto.caption}</Local.span>
          </Local.a>
          <PhotoCredit credit={southGoaPhoto.credit} className="home-destination-credit" />
        </Local.figure>
        <Local.div className="home-destination-copy">
          <Local.h2>Explore India<br /><Local.em>by region.</Local.em></Local.h2>
          <Local.p>Start with a coast, city or hill country you want to spend time in. The regional guides connect nearby stops so you can build a route at your pace.</Local.p>
          <Local.nav className="home-region-links" aria-label="Regions of India">
            {destinationRegions.map((region) => (
              <Local.a key={region.slug} href={destinationRegionPath(region)}>{region.name}</Local.a>
            ))}
          </Local.nav>
          <Local.a className="text-link" href="/destinations-in-india">See all destinations</Local.a>
        </Local.div>
      </Local.section>

      <Local.section className="section coastal-services" id="travel-services">
        <SectionHeading title="Help with the details" copy="Arrange a stay, a local transfer or a day of guided sightseeing." />
        <Local.div className="service-highlight-grid">
          {serviceHighlights.map((service) => (
            <Local.a className="service-highlight-card" href={service.href} key={service.title}>
              <Local.img src={getTravelPhotography(service.href).hero.src} alt="" loading="lazy" />
              <Local.span className="service-highlight-copy"><Local.strong>{service.title}</Local.strong><Local.span>{service.detail}</Local.span></Local.span>
            </Local.a>
          ))}
        </Local.div>
      </Local.section>

      <Local.section className="section coastal-offers" id="seasonal-journeys">
        <SectionHeading title="Seasonal journey ideas" />
        <Local.div className="coastal-offer-grid">
          {seasonalJourneys.map((journey) => (
            <Local.a className="coastal-offer-card" href={'/contact?destination=' + encodeURIComponent(journey.destination) + '&request=' + encodeURIComponent('Ask about seasonal travel dates')} key={journey.title}>
              <Local.img src={imageUrl(journey.image, 800)} alt="" loading="lazy" />
              <Local.span className="coastal-offer-copy"><Local.small>{journey.season}</Local.small><Local.strong>{journey.title}</Local.strong><Local.span>Ask about availability</Local.span></Local.span>
            </Local.a>
          ))}
        </Local.div>
      </Local.section>

      <Local.section className="section coastal-international" id="international-tours">
        <SectionHeading title="International tours" copy="Explore Asia, the Middle East and Europe." link="All international destinations" href={internationalPath} />
        <InternationalToursNotice />
        <Local.div className="world-destinations">
          {internationalDestinations.map((place) => {
            const { hero } = getTravelPhotography(place.path)
            return (
              <Local.a href={place.path} key={place.path}>
                <Local.img src={hero.src} alt={hero.alt} loading="lazy" />
                <Local.span>{place.title}</Local.span>
              </Local.a>
            )
          })}
        </Local.div>
      </Local.section>

      <Local.section className="section coastal-testimonials" id="traveller-stories">
        <Local.div className="coastal-testimonial-intro">
          <Local.h2>Travelled with us?</Local.h2>
          <Local.p>Tell us about your trip, from what worked well to what we could improve.</Local.p>
        </Local.div>
        <Local.a className="button button-ghost" href="/contact?request=Share%20traveller%20feedback">Share feedback</Local.a>
      </Local.section>

      <Local.section className="section coastal-gallery">
        <SectionHeading title="Postcards from the road" link="Browse destinations" href="/destinations-in-india" />
        <Local.div className="coastal-gallery-grid">
          {galleryRoutes.map((path) => {
            const { hero } = getTravelPhotography(path)
            return (
              <Local.figure key={path}>
                <Local.a href={path} aria-label={'Explore ' + hero.caption}>
                  <Local.img src={hero.src} alt={hero.alt} loading="lazy" />
                </Local.a>
                <PhotoCaption photo={hero} />
              </Local.figure>
            )
          })}
        </Local.div>
      </Local.section>

      <HomeFaqSection />
      <NewsletterSignup apiUrl={apiUrl} />
    </Local.div>
  )
}

export function DestinationsPage() {
  return (
    <>
      <PageMasthead label="Destinations in India" title="Find your next destination" variant="directory"
        intro="From the Himalaya to the Indian Ocean, find ideas for your next trip." photo={getTravelPhotography('/destinations-in-india').hero} />
      <Local.section className="section page-section">
        <SectionHeading eyebrow="TAKE THE SCENIC ROUTE" title="India, in all its colours" copy="Pick a place to begin. We'll help you find everything that comes after." />
        <Local.div className="destination-grid destination-grid-large">
          {destinations.map((place, index) => <DestinationCard key={place.name} place={place} index={index} />)}
        </Local.div>
      </Local.section>
    </>
  )
}

const packageTopicPaths = new Set([...priorityTourPackagePages, ...featuredTourPackages].map(({ path }) => path))

export function ToursPage({ tours, error, loading, search }) {
  const { language, captureLanguage } = useLocalization()
  const destination = search.get('destination')
  const normalizedDestination = destination?.trim().toLowerCase()
  const visibleTours = destination
    ? tours.filter((tour) => {
      const translated = localizedTour(tour, language)
      const details = [tour.region, tour.name, translated?.region, translated?.name].join(' ').toLowerCase()
      return details.includes(normalizedDestination) ||
        normalizedDestination.split(/\s+/).some((term) => term.length > 3 && details.includes(term))
    })
    : tours
  const page = findTravelPage(packagesPath)
  const { hero, gallery } = getTravelPhotography(page.path)
  const collections = travelPages.filter(({ kind }) => kind === 'tour-collection')
  const collectionPaths = new Set(collections.map(({ path }) => path))
  const relatedTrips = page.links.filter((path) => !packageTopicPaths.has(path) && !collectionPaths.has(path)).map(findTravelPage)
  const collectionGroups = [
    ['popular', 'Popular destination packages'], ['state', 'State tour packages'], ['pilgrimage', 'Pilgrimage destination packages'],
    ['style', 'Travel styles and groups'],
  ]
  const styleLinks = [internationalPath, '/family-tour-packages-india', '/buddhist-tours-in-india', '/india-luxury-tours',
    '/india-private-tours', '/india-cultural-tours', '/india-heritage-tours', '/india-wildlife-safari'].map(findTravelPage).filter(Boolean)
  const enquiryQuery = new URLSearchParams()

  for (const field of ['destination', 'month', 'date', 'travellers', 'request']) {
    const value = search.get(field)
    if (value) enquiryQuery.set(field, value)
  }
  const browsing = enquiryQuery.size === 0
  const contents = [
    ['featured-packages', 'Featured itineraries'],
    ['published-journeys', 'Live catalogue'],
  ]
  if (!browsing) contents.reverse()
  if (collections.length) contents.push(['package-collections', 'Packages by destination'])
  contents.push(['package-topics', 'Travel styles'])

  const catalogue = (
    <Local.section className="section published-journeys" id="published-journeys">
      <SectionHeading title={language === 'en' && destination ? 'Journeys in ' + destination : 'Explore our itineraries'} />
      {!browsing && (
        <Local.div className="filter-note filter-actions">
          <Local.a href={packagesPath}>Clear search</Local.a>
          <Local.a href={'/contact?' + enquiryQuery.toString()}>Enquire about this trip</Local.a>
        </Local.div>
      )}
      <TourGrid tours={visibleTours} error={error} loading={loading} />
    </Local.section>
  )

  if ((captureLanguage ?? language) !== 'en') return (
    <article className="tours-catalogue">
      <Breadcrumbs page={page} />
      <PageMasthead label="Tours across India" title="India tour packages"
        intro="Browse sample routes and request a quote for your dates."
        photo={hero} variant="tour">
        <div className="travel-masthead-actions"><Local.a className="button button-light" href="#published-journeys">Browse itineraries</Local.a></div>
      </PageMasthead>
      {catalogue}
    </article>
  )

  return (
    <Local.article className="tours-catalogue">
      <Breadcrumbs page={page} />
      <PageMasthead label="Tours across India" title={page.title} intro={page.description} photo={hero} variant="tour">
        <Local.div className="travel-masthead-actions">
          <Local.a className="button button-light" href={browsing ? '#featured-packages' : '#published-journeys'}>
            {browsing ? 'Browse itineraries' : 'View your results'}
          </Local.a>
          <Local.a className="button button-ghost" href={hotelBookingPath}>Hotels and stays</Local.a>
        </Local.div>
      </PageMasthead>
      <PageContents links={contents} />
      <SeoCategoryContent path={page.path} />
      {!browsing && catalogue}
      <Local.section className="section coastal-packages catalogue-featured" id="featured-packages">
        <SectionHeading title="Featured itineraries" copy="See where each itinerary goes and how to spend your time along the way." />
        <FeaturedPackageCards />
      </Local.section>
      {browsing && catalogue}
      {collections.length > 0 && <Local.section className="section travel-links-section package-topics-section" id="package-collections">
        <Local.h2>Tour packages by destination and travel style</Local.h2>
        {collectionGroups.map(([key, title]) => {
          const entries = collections.filter(({ tourGroup }) => tourGroup === key)
          return entries.length > 0 && <Local.div className="tour-package-collection" key={key}>
            <Local.h3>{title}</Local.h3>
            <Local.ul className="category-links">
              {[...entries, ...(key === 'style' ? styleLinks : [])].map(({ path, title }) => <Local.li key={path}>
                <Local.a href={path}>{title}</Local.a>
              </Local.li>)}
            </Local.ul>
          </Local.div>
        })}
      </Local.section>}
      <TravelGallery photos={gallery} title="What kind of trip are you looking for?"
        copy="The places below work well as starting points for heritage, backwater or hill-country trips. Compare the travel days and overnight stops as you look through the itineraries." />
      <Local.section className="section travel-links-section package-topics-section" id="package-topics" aria-labelledby="package-topics-heading">
        <Local.h2 id="package-topics-heading">Browse by travel style</Local.h2>
        <Local.nav className="category-links" aria-label="Other India tour packages">
          {relatedTrips.map(({ path, title }) => <Local.a key={path} href={path}>{title}</Local.a>)}
        </Local.nav>
        <Local.div className="travel-links package-topic-grid">
          {priorityTourPackagePages.slice(1).map(({ path, title }) => (
            <Local.a key={path} href={path}><Local.strong>{title}</Local.strong></Local.a>
          ))}
        </Local.div>
      </Local.section>
    </Local.article>
  )
}

export function AboutPage() {
  const { hero, gallery } = getTravelPhotography('/about')

  return (
    <Local.article className="about-page">
      <PageMasthead label="About Royal Yatri" title="Travel India your way."
        intro="Royal Yatri helps travellers plan India trips around the places they’re curious about and the way they like to travel." photo={hero} variant="service">
        <Local.div className="travel-masthead-actions"><Local.a className="button button-dark" href="#our-story">Our story</Local.a></Local.div>
      </PageMasthead>
      <PageContents links={[['our-story', 'Our story'], ['our-approach', 'Our approach']]} />
      <Local.section className="story-section about-story" id="our-story">
        <TravelPhoto className="about-story-photo" photo={gallery[0]} detail />
        <Local.div className="story-copy" id="founder">
          <Local.h2>How we plan <Local.em>your trip.</Local.em></Local.h2>
          <p className="story-founder">
            <strong>{founderName}</strong>
            <Local.span>Founder of Royal Yatri</Local.span>
          </p>
          <Local.p>Royal Yatri started with a simple idea: travel should open doors, not just tick boxes. Today, we bring together local hosts, thoughtful planners and travellers ready to look a little closer.</Local.p>
          <Local.p>A guided walk through Jaipur’s old city is a good example. We can plan time for the architecture, the markets and a chai stop, and work out which other sights fit comfortably into the same day.</Local.p>
          <Local.a className="text-link" href="/contact">Plan a trip with us</Local.a>
        </Local.div>
      </Local.section>
      <Local.section className="values-strip" id="our-approach" aria-label="Our approach">
        <Local.div><Local.strong>Local first</Local.strong><Local.span>Meet the people who make a place.</Local.span></Local.div>
        <Local.div><Local.strong>Thoughtful always</Local.strong><Local.span>Good for you, kinder to the places you visit.</Local.span></Local.div>
        <Local.div><Local.strong>Made for you</Local.strong><Local.span>Just good conversations.</Local.span></Local.div>
      </Local.section>
    </Local.article>
  )
}

export function ContactPage({ search, apiUrl = '/api' }) {
  const { hero, gallery } = getTravelPhotography('/contact')
  return (
    <Local.article className="contact-page">
      <PageMasthead label="Contact Royal Yatri" title="Plan your India trip."
        intro="Send us your travel dates, the places you have in mind and who’s coming. We’ll help you work out a route, stays and transfers for your group." photo={hero} variant="service">
        <Local.div className="travel-masthead-actions">
          <Local.a className="button button-dark" href="#enquiry">Send an enquiry</Local.a>
          <Local.a className="button button-ghost" href={supportWhatsAppUrl} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</Local.a>
        </Local.div>
      </PageMasthead>
      <TripEnquiry search={search} apiUrl={apiUrl} />
      <TravelGallery photos={gallery} title="Questions about an existing booking?"
        copy="Have your booking reference handy when you email or message the team about an itinerary or transfer you’ve already arranged." />
    </Local.article>
  )
}

function TripEnquiry({ search = new URLSearchParams(), apiUrl = '/api' }) {
  const { language, t } = useLocalization()
  const { currency, effectiveCurrency } = usePricing()
  const requestedPackage = search.get('package')
  const hotelRequest = search.get('hotelRequest') === '1' && !requestedPackage
  const hotelSlug = hotelRequest ? search.get('hotel') : null
  const requestedHotel = hotelSlug ? findTravelPage(hotelDetailPath(hotelSlug))?.hotel : null
  const hotelName = requestedHotel?.name ?? search.get('property')?.slice(0, 120)
  const hotelMarket = requestedHotel?.market ?? search.get('market')
  const catalogueId = /^[\w-]{1,100}$/.test(requestedPackage ?? '') ? requestedPackage : null
  const tourName = search.get('tour')?.trim().slice(0, 160)
  const destination = search.get('destination')?.trim().slice(0, 100) || ''
  const email = search.get('email')?.trim().slice(0, 254) || ''
  const travellingFrom = search.get('from')?.trim().slice(0, 100) || ''
  const places = [...new Set([
    ...destinations.map(({ name }) => name),
    ...internationalDestinations.map(({ title }) => title),
    destination,
  ])].filter(Boolean)
  const draft = [
    ['Request', search.get('request')],
    ['Tour', t(tourName)],
    ['Hotel', hotelRequest ? hotelName : null],
    ['Preferred month', search.get('month')],
    ['Travel date', search.get('date')],
    ['Travellers', search.get('travellers')],
  ].filter(([, value]) => value).map(([label, value]) => t(label) + ' - ' + value.slice(0, 160)).join('\n')
  const [status, setStatus] = React.useState('idle')
  const [message, setMessage] = React.useState('')
  const [whatsappLink, setWhatsappLink] = React.useState('')
  const [quote, setQuote] = React.useState(null)
  const [refresh, setRefresh] = React.useState(0)
  const submitting = React.useRef(false)
  const price = quote?.catalogueId === catalogueId && quote.displayCurrency === effectiveCurrency ? quote : null

  React.useEffect(() => {
    if (!catalogueId) return
    const controller = new AbortController()
    fetchIndicativePrice(apiUrl, catalogueId, effectiveCurrency, controller.signal)
      .then(({ data }) => { if (!controller.signal.aborted) setQuote(data) })
      .catch(() => {
        if (!controller.signal.aborted) setQuote({ catalogueId, displayCurrency: effectiveCurrency, unavailable: true })
      })
    return () => controller.abort()
  }, [apiUrl, catalogueId, effectiveCurrency, refresh])

  async function handleEnquirySubmit(event) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const formData = new FormData(form)
    const enquiry = Object.fromEntries(formData)
    const hotelStay = hotelRequest ? {
      ...(hotelSlug ? { hotel: hotelSlug } : {}),
      ...(hotelMarket ? { market: hotelMarket } : {}),
      guests: enquiry.tourists, rooms: enquiry.rooms, checkIn: enquiry.checkIn, checkOut: enquiry.checkOut,
    } : null
    if (hotelStay && (Boolean(hotelStay.checkIn) !== Boolean(hotelStay.checkOut) ||
      (hotelStay.checkIn && hotelStay.checkOut <= hotelStay.checkIn) || Number(hotelStay.rooms) > Number(hotelStay.guests))) {
      setStatus('error')
      setMessage('Enter both travel dates in order and choose at least one guest per room.')
      return
    }
    submitting.current = true
    setStatus('submitting')
    setMessage('')
    setWhatsappLink('')
    const whatsappMessage = [
      t('Hello Royal Yatri! I want to plan a trip.'),
      '',
      t('Name') + ': ' + enquiry.name,
      t('Email') + ': ' + enquiry.email,
      t('Phone') + ': ' + enquiry.phone,
      t('Number of tourists') + ': ' + enquiry.tourists,
      t('Travelling from') + ': ' + enquiry.from,
      t('Travelling to') + ': ' + enquiry.destination,
      ...(hotelStay ? [
        t('Hotel') + ': ' + (hotelName || enquiry.destination),
        t('Rooms') + ': ' + hotelStay.rooms,
        t('Check-in') + ': ' + hotelStay.checkIn,
        t('Check-out') + ': ' + hotelStay.checkOut,
      ] : []),
      '',
      t('Trip message') + ': ' + enquiry.message,
    ].join('\n')
    const whatsappUrl = supportWhatsAppUrl + '?text=' + encodeURIComponent(whatsappMessage)

    try {
      await submitEnquiry(apiUrl, {
        name: enquiry.name,
        email: enquiry.email,
        phone: enquiry.phone,
        destination: enquiry.destination,
        travellingFrom: enquiry.from,
        tourists: enquiry.tourists,
        message: enquiry.message,
        language,
        currency,
        ...(hotelStay ? { hotelStay } : {}),
        ...(price?.token ? { catalogueId, displayCurrency: effectiveCurrency, priceToken: price.token } : {}),
      })
      trackLead(hotelRequest ? 'hotel_enquiry' : 'trip_enquiry')
      setStatus('success')
      setMessage(hotelRequest ? 'Our travel team will contact you about a quote. You can also send the stay details through WhatsApp.'
        : 'Thank you! Our travel team will contact you soon. You can also send the trip details through WhatsApp.')
      setWhatsappLink(whatsappUrl)
      form.reset()
    } catch (error) {
      setStatus('error')
      if (error.code === 'PRICE_EXPIRED') {
        setQuote(null)
        setRefresh((attempt) => attempt + 1)
      }
      const detail = error.fields ? Object.values(error.fields)[0]
        : ['PRICE_EXPIRED', 'INVALID_HOTEL_STAY'].includes(error.code) ? error.message : null
      setMessage(detail || 'We could not reach our travel team. Please try again.')
    } finally {
      submitting.current = false
    }
  }

  return (
    <Local.section className="section contact-section" id="enquiry">
      <Local.div className="contact-intro">
        <Local.h2>Contact details</Local.h2>
        <Local.p>Tell us where you want to go, when you’re thinking of travelling and what you’d love to do.</Local.p>
        <Local.div className="contact-detail"><Local.span>Address</Local.span><address>{companyAddress}</address></Local.div>
        <Local.div className="contact-detail"><Local.span>Phone</Local.span><Local.a href={supportPhoneUrl}>{supportPhoneNumber}</Local.a></Local.div>
        <Local.div className="contact-detail"><Local.span>EMAIL</Local.span><Local.a href={supportEmailUrl}>{supportEmail}</Local.a></Local.div>
        <Local.div className="contact-detail">
          <Local.span>WHATSAPP</Local.span>
          <Local.a href={supportWhatsAppUrl} target="_blank" rel="noopener noreferrer">Message us at {supportPhoneNumber}</Local.a>
        </Local.div>
        <Local.div className="contact-detail"><Local.span>OFFICE HOURS</Local.span><Local.strong>Monday to Saturday, 9am&ndash;6pm IST</Local.strong></Local.div>
      </Local.div>
      <Local.form className="contact-form" aria-labelledby="enquiry-heading" onSubmit={handleEnquirySubmit}>
        <Local.h2 id="enquiry-heading">{hotelRequest ? 'Request a hotel quote' : 'Plan Your Trip'}</Local.h2>
        {hotelRequest && hotelName && <p><strong>{hotelName}</strong></p>}
        {catalogueId && <div className="contact-price">
          {tourName && <strong>{t(tourName)}</strong>}
          <div aria-live="polite">
            {price?.token ? <><Local.strong>Indicative package price</Local.strong>{' '}
              {money(price.displayAmount, price.displayCurrency, language)}<PriceNote snapshotDate={price.rateDate} /></>
              : price?.unavailable ? <Local.p>The current price is unavailable. You can still request a quote.</Local.p>
                : <Local.p>Checking the indicative price…</Local.p>}
          </div>
          <CurrencySelector />
        </div>}
        <Local.div className="form-row">
          <Local.label>Your name<Local.input name="name" autoComplete="name" required minLength="2" maxLength="80" placeholder="Full name" /></Local.label>
          <Local.label>Email address<Local.input name="email" type="email" autoComplete="email" defaultValue={email} required maxLength="254" placeholder="you@example.com" /></Local.label>
        </Local.div>
        <Local.div className="form-row">
          <Local.label>Phone number<Local.input name="phone" type="tel" autoComplete="tel" required minLength="7" maxLength="24" pattern="[+\(\)0-9\s.\-]{7,24}" placeholder="+91 98765 43210" /></Local.label>
          <Local.label>{hotelRequest ? 'Number of guests' : 'Number of tourists'}
            <Local.input name="tourists" type="number" min="1" max="100" step="1" required placeholder="2"
              defaultValue={hotelRequest ? search.get('guests') || '2' : undefined} />
          </Local.label>
        </Local.div>
        {hotelRequest && <Local.div className="form-row hotel-stay-row">
          <Local.label>Check-in<Local.input name="checkIn" type="date" defaultValue={search.get('checkIn') || ''} /></Local.label>
          <Local.label>Check-out<Local.input name="checkOut" type="date" defaultValue={search.get('checkOut') || ''} /></Local.label>
          <Local.label>Rooms<Local.input name="rooms" type="number" min="1" max="30" required defaultValue={search.get('rooms') || '1'} /></Local.label>
        </Local.div>}
        <Local.div className="form-row">
          <Local.label>Travelling from (starting place)<Local.input name="from" defaultValue={travellingFrom} required minLength="2" maxLength="100" placeholder="Your city or airport" /></Local.label>
          <Local.label>Travelling to (destination)
            <Local.input name="destination" list="trip-destinations" defaultValue={destination} required minLength="2" maxLength="100" placeholder="Where do you want to go?" />
            <datalist id="trip-destinations">
              {places.map((place) => <Local.option key={place} value={place} />)}
            </datalist>
          </Local.label>
        </Local.div>
        <Local.label>Type your trip message
          <Local.textarea name="message" defaultValue={draft} rows="5" required minLength="10" maxLength="2000"
            placeholder="Share travel dates, trip duration, preferred hotels, budget and any special requirements." />
        </Local.label>
        {message && <Local.div className={'form-message form-message-' + (status === 'error' ? 'error' : 'success')}
          role={status === 'error' ? 'alert' : 'status'} aria-live={status === 'error' ? 'assertive' : 'polite'}>
          {status === 'success' && <Local.strong>Enquiry submitted successfully!</Local.strong>}
          <Local.span>{message}{whatsappLink && <> <Local.a href={whatsappLink} target="_blank" rel="noopener noreferrer">Open WhatsApp</Local.a></>}</Local.span>
        </Local.div>}
        <Local.button className="button button-dark form-submit" type="submit"
          disabled={status === 'submitting' || (hotelRequest && status === 'success') || Boolean(catalogueId && !price)}>
          {status === 'submitting' ? 'Sending enquiry…' : 'Send enquiry'}
        </Local.button>
        <Local.small className="form-privacy">Your details are only used to help plan your trip. <Local.a href="/privacy-policy">Privacy policy</Local.a></Local.small>
      </Local.form>
    </Local.section>
  )
}

const faqs = [
  ['Can you tailor a trip just for me?', 'Absolutely. Our journeys are a starting point. Tell us what you love, how you like to travel and what you want to spend.'],
  ['How far ahead should I plan?', 'For peak season and popular stays, three to six months gives you the best choice. If your dates are closer, get in touch anyway.'],
  ['Are your tours private or group journeys?', 'We offer both. Many itineraries can be arranged as private journeys, and some departures are shared with a small group.'],
  ['What is included in a tour package?', 'Your itinerary will show the accommodation, transport, experiences and meals included, along with anything you may want to add.'],
  ['Can you help with hotels and local transport?', 'Yes. We can discuss stays, airport transfers, private drivers and local experiences as part of your journey.'],
  ['What should I include in my enquiry?', 'Share your preferred dates, destinations, group size, travel pace and approximate budget. Mention room, meal, mobility or activity needs so the first itinerary can be more useful.'],
  ['When is a tour booking confirmed?', 'An enquiry begins the planning conversation. Review the final itinerary, itemised services, payment instructions and booking terms, then look for written confirmation from the travel team.'],
  ['Can I request changes to a proposed itinerary?', 'Yes. Send your preferred changes before confirming the trip. The team can discuss what is possible for your dates, route and selected services.'],
  ['Can you plan for children or accessibility needs?', 'Share the ages of children, walking preferences, mobility needs and room requirements early so the itinerary and stays can be considered accordingly.'],
]

export function FAQPage() {
  const { hero, gallery } = getTravelPhotography('/faq')
  return (
    <Local.article className="faq-page">
      <PageMasthead label="Trip planning help" title="FAQs about planning a trip to India"
        intro="Find answers about custom itineraries, private travel, what packages include and how to confirm your booking." photo={hero} variant="service">
        <Local.div className="travel-masthead-actions"><Local.a className="button button-dark" href="#trip-questions">Browse questions</Local.a></Local.div>
      </PageMasthead>
      <Local.section className="section faq-section" id="trip-questions">
        <Local.div className="faq-heading">
          <Local.h2>Common questions</Local.h2>
          <Local.p>Can't find what you're looking for? <Local.a href="/contact">Talk to a real person.</Local.a></Local.p>
        </Local.div>
        <Local.div className="faq-list">
          {planningFaqs.map(([question, answer]) => (
            <Local.details key={question}><Local.summary>{question}<Local.span aria-hidden="true">+</Local.span></Local.summary><Local.p>{answer}</Local.p></Local.details>
          ))}
        </Local.div>
      </Local.section>
      <TravelGallery photos={gallery} title="Details to check before you book"
        copy="Once you’ve chosen a route, check where each transfer begins and what facilities are included with your stay." />
    </Local.article>
  )
}

export function NotFoundPage() {
  return (
    <PageMasthead title={<>Page <Local.em>not found.</Local.em></>} variant="service"
      intro="Start from the homepage to browse destinations and tour packages." photo={getTravelPhotography('/404').hero}>
      <Local.div className="travel-masthead-actions">
        <Local.a className="button button-dark" href="/">Back to homepage</Local.a>
      </Local.div>
    </PageMasthead>
  )
}
