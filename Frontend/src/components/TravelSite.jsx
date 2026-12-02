import React from 'react'
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion'
import BadgeCheck from 'lucide-react/icons/badge-check'
import CalendarDays from 'lucide-react/icons/calendar-days'
import ChevronRight from 'lucide-react/icons/chevron-right'
import Compass from 'lucide-react/icons/compass'
import Headphones from 'lucide-react/icons/headphones'
import MapPin from 'lucide-react/icons/map-pin'
import MessageCircle from 'lucide-react/icons/message-circle'
import Plane from 'lucide-react/icons/plane'
import Search from 'lucide-react/icons/search'
import ShieldCheck from 'lucide-react/icons/shield-check'
import Sparkles from 'lucide-react/icons/sparkles'
import Users from 'lucide-react/icons/users'
import publishedCatalogue from '../../../RoyalYatraBackend/tourCatalogue.json' with { type: 'json' }
import { supportEmail, supportEmailUrl, supportWhatsAppNumber, supportWhatsAppUrl } from '../contactDetails.js'
import { destinationRegionPath, destinationRegions } from '../seo/destinationDirectory.js'
import HomeSupport from './HomeSupport.jsx'
import DestinationMenu from './layout/DestinationMenu.jsx'
import IndiaMenu from './layout/IndiaMenu.jsx'
import Breadcrumbs from './seo-pages/Breadcrumbs.jsx'
import { PageContents, PageMasthead } from './seo-pages/PageMasthead.jsx'
import TourPackageMenu from './layout/TourPackageMenu.jsx'
import { PhotoCaption, TravelGallery, TravelPhoto } from './seo-pages/TravelPhoto.jsx'
import { featuredTourPackages } from '../seo/featuredTourPackages.js'
import { getAssetByFileName, getAssetForLabel, getAssetFromFolder } from '../assetLibrary.js'
import { getTravelPhotography, homeHero } from '../travelPhotography.js'
import {
  findTravelPage,
  internationalDestinations,
  internationalPath,
  onlinePaymentPath,
  packagesPath,
  priorityTourPackagePages,
} from '../seo/travelPages.js'

const currentYear = new Date().getFullYear()
const earliestTravelDate = new Date().toISOString().slice(0, 10)
const brandImage = getAssetByFileName('logo.webp') || getAssetByFileName('logo.png') || '/logo.webp'

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Packages', href: packagesPath },
  { label: 'Destinations', href: '/destinations-in-india' },
  { label: 'India Trip', href: '/india' },
  { label: 'Services', href: '/#travel-services' },
  { label: 'About us', href: '/about' },
  { label: 'Contact', href: '/contact' },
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
  return <span aria-hidden="true">{diagonal ? '\u2197' : '\u2192'}</span>
}

function Header({ pathname }) {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [activePanel, setActivePanel] = React.useState(null)

  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="Royal Yatri home">
        <img className="brand-logo" src={brandImage} width={360} height={120} alt="Royal Yatri" />
      </a>
      <button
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
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <nav id="main-navigation" className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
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
            <a key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
              className={highlighted ? 'button button-dark nav-cta' : undefined}
            >
              {label}
            </a>
          )
        })}
      </nav>
      <div className="header-actions">
        <a className="header-support" href={supportWhatsAppUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={17} aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <a className="button button-dark header-booking" href="/contact">Plan a trip</a>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-about">
          <a className="brand brand-footer" href="/"><img className="brand-logo" src={brandImage} width={360} height={120} alt="Royal Yatri" /></a>
          <p>Private tours, family holidays and tailor-made journeys through India.</p>
          <HomeSupport />
        </div>
        <div className="footer-column">
          <h3>Explore</h3>
          <a href="/destinations-in-india">Destinations</a>
          <a href={packagesPath}>India tour packages</a>
          <a href={internationalPath}>International tours</a>
          <a href="/buddhist-tours-in-india">Buddhist tours</a>
          <a href="/india">Explore India</a>
          <a href="/about">Our story</a>
        </div>
        <div className="footer-column">
          <h3>Trip services</h3>
          <a href="/family-tour-packages-india">Family holidays</a>
          <a href="/packages/category/luxury">Luxury escapes</a>
          <a href="/hotel-booking-india">Hotels and stays</a>
          <a href="/taxi-booking-india">Taxi and transfers</a>
          <a href="/customized-tour-packages">Custom itineraries</a>
          <a href={onlinePaymentPath}>Online payment</a>
        </div>
        <div className="footer-column">
          <h3>Contact</h3>
          <a href="/contact">Plan a trip</a>
          <a href={supportEmailUrl}>{supportEmail}</a>
          <a href={supportWhatsAppUrl} target="_blank" rel="noopener noreferrer">WhatsApp {supportWhatsAppNumber}</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>&copy; {currentYear} Royal Yatri.</span>
        <div><a href="/faq">FAQs</a><a href="/contact">Get in touch</a></div>
      </div>
    </footer>
  )
}

export function SiteLayout({ pathname, children }) {
  const mainRef = React.useRef(null)

  React.useEffect(() => {
    const main = mainRef.current
    const prefersReducedMotion = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
    if (!main || prefersReducedMotion || !('IntersectionObserver' in window)) return undefined

    const targets = main.querySelectorAll('.section, .values-strip, .callout, .coastal-trust')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-revealed')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' })

    targets.forEach((element, index) => {
      element.style.setProperty('--reveal-delay', Math.min(index * 35, 175) + 'ms')
      element.classList.add('reveal-on-scroll')
      observer.observe(element)
    })

    return () => observer.disconnect()
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header key={pathname} pathname={pathname} />
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        <div className="route-page-enter" key={pathname}>{children}</div>
      </main>
      <Footer />
    </>
  )
}

function SectionHeading({ eyebrow, title, copy, link, href }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {link && <a className="text-link" href={href}>{link}</a>}
    </div>
  )
}

function DestinationCard({ place, index }) {
  const { hero } = getTravelPhotography(place.href)
  return (
    <a className={'destination-card destination-card-' + (index + 1)} href={place.href}>
      <img src={hero.src} alt={hero.alt} loading="lazy" />
      <span className="destination-overlay">
        <span className="destination-copy"><strong>{place.name}</strong><span>{place.detail}</span></span>
        <span className="round-arrow"><Arrow diagonal /></span>
      </span>
    </a>
  )
}

function PackageCard({ tour, showLiveDetails }) {
  const enquiryHref = '/contact?tour=' + encodeURIComponent(tour.name)
  const tourImage = getAssetForLabel(tour.name + ' ' + tour.region) || imageUrl(tour.image, 780)
  return (
    <article className="tour-card">
      <a className="tour-image" href={enquiryHref} aria-label={'Enquire about ' + tour.name}>
        <img src={tourImage} alt={tour.name} loading="lazy" />
        {tour.tag && <span className="tour-tag">{tour.tag}</span>}
        <span className="tour-image-arrow"><Arrow diagonal /></span>
      </a>
      <div className="tour-card-body">
        <div className="tour-meta">
          <span>{tour.region}</span>
          {showLiveDetails && <span className="tour-rating">&#9733; {tour.rating}</span>}
        </div>
        <h3><a href={enquiryHref}>{tour.name}</a></h3>
        <p>{tour.summary}</p>
        <div className="tour-card-bottom">
          <span>{tour.duration}</span>
          {showLiveDetails
            ? <strong>&#8377;{Number(tour.price).toLocaleString('en-IN')} <small>/ person</small></strong>
            : <a className="text-link" href={enquiryHref}>Request a quote</a>}
        </div>
      </div>
    </article>
  )
}

function TourGrid({ tours, error, loading, limit, showLiveDetails = true }) {
  if (loading) return <p className="api-state" role="status">Finding journeys for you…</p>
  if (error) return <p className="api-state api-error" role="status">{error}</p>
  if (!tours.length) return <p className="api-state">New journeys are being added. Please check back soon.</p>

  return (
    <div className="tour-grid">
      {tours.slice(0, limit ?? tours.length).map((tour) => (
        <PackageCard key={tour.id} tour={tour} showLiveDetails={showLiveDetails} />
      ))}
    </div>
  )
}

function SearchBar() {
  const [category, setCategory] = React.useState('tours')
  const [destination, setDestination] = React.useState('')
  const [date, setDate] = React.useState('')
  const [travellers, setTravellers] = React.useState('2')

  function searchTrips(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (destination) params.set('destination', destination)
    if (date) params.set('date', date)
    params.set('travellers', travellers)

    if (category === 'flights' || category === 'hotels') {
      const request = category === 'flights' ? 'Flight planning assistance' : 'Hotel planning assistance'
      params.set('request', request)
      window.location.assign('/contact?' + params.toString())
      return
    }

    window.location.assign(packagesPath + '?' + params.toString())
  }

  return (
    <div className="search-panel">
      <div className="booking-tabs" role="group" aria-label="What are you planning?">
        {bookingCategories.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={category === id ? 'booking-tab is-active' : 'booking-tab'}
            type="button"
            aria-pressed={category === id}
            onClick={() => setCategory(id)}
          >
            <Icon size={17} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
      <form className="search-bar" id="booking-search" aria-label="Trip search" onSubmit={searchTrips}>
        <label className="search-field">
          <span><MapPin size={15} aria-hidden="true" /> Destination</span>
          <select name="destination" value={destination} onChange={(event) => setDestination(event.target.value)} required>
            <option value="" disabled>Where would you like to go?</option>
            {destinations.map(({ name }) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label className="search-field">
          <span><CalendarDays size={15} aria-hidden="true" /> Travel date</span>
          <input type="date" name="date" min={earliestTravelDate} value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label className="search-field">
          <span><Users size={15} aria-hidden="true" /> Travellers</span>
          <select name="travellers" value={travellers} onChange={(event) => setTravellers(event.target.value)}>
            <option value="1">1 traveller</option>
            <option value="2">2 travellers</option>
            <option value="3">3 travellers</option>
            <option value="4">4 travellers</option>
            <option value="5">5+ travellers</option>
          </select>
        </label>
        <button className="button button-orange search-submit" type="submit">
          <Search size={18} aria-hidden="true" /> Search
        </button>
      </form>
    </div>
  )
}

function PhotoCredit({ credit, className }) {
  if (!credit) return null
  return (
    <p className={className}>
      <a href={credit.source}>{credit.author}</a> <span aria-hidden="true">&middot;</span> <a href={credit.licenseUrl}>{credit.license}</a>
    </p>
  )
}

function FeaturedPackageCards() {
  return (
    <div className="featured-tour-grid">
      {featuredTourPackages.map((tour) => {
        const { hero } = getTravelPhotography(tour.path)
        return (
          <article className="featured-tour-card" key={tour.path}>
            <a href={tour.path} className="featured-tour-link">
              <div className="featured-tour-media">
                <img src={hero?.src ?? tour.heroImage} alt={hero?.alt ?? tour.heroAlt} loading="lazy" />
                <span className="featured-tour-duration">{tour.itinerary.length} days</span>
              </div>
              <div className="featured-tour-copy">
                <div><h3>{tour.menuLabel}</h3><p>{tour.route}</p></div>
              </div>
            </a>
            <PhotoCredit credit={hero ? hero.credit : tour.heroCredit} className="featured-tour-credit" />
          </article>
        )
      })}
    </div>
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
      const response = await fetch(apiUrl + '/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          message: 'Newsletter subscription request. The traveller explicitly opted in to receive occasional travel updates.',
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'We could not submit your request. Please try again.')
      setStatus('success')
      setMessage('Thanks — your request has been recorded.')
      form.reset()
    } catch (error) {
      setStatus('error')
      setMessage(error.message || 'We could not reach our travel team. Please try again.')
    }
  }

  return (
    <section className="coastal-newsletter">
      <div className="newsletter-copy">
        <span className="eyebrow">A LITTLE INSPIRATION, NOW AND THEN</span>
        <h2>Good journeys<br /><em>start with a note.</em></h2>
        <p>Request occasional travel inspiration and hear from us about newsletter availability.</p>
        <p className="newsletter-disclosure">Requests are recorded through our enquiry service; there is no automated mailing list yet.</p>
      </div>
      <form className="newsletter-form" onSubmit={subscribe}>
        <label>Your name<input name="name" autoComplete="name" required minLength="2" maxLength="80" placeholder="How should we address you?" /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" /></label>
        <label className="newsletter-consent"><input name="consent" type="checkbox" required /> <span>I’m happy for Royal Yatri to contact me about travel updates.</span></label>
        {message && <p className={'form-message form-message-' + (status === 'error' ? 'error' : 'success')} role="status">{message}</p>}
        <button className="button button-orange" type="submit" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Sending request…' : 'Request updates'}
        </button>
      </form>
    </section>
  )
}

function HomeFaqSection() {
  return (
    <section className="section coastal-faq" id="faqs">
      <div className="faq-heading">
        <span className="eyebrow">GOOD TO KNOW</span>
        <h2>A few things you might wonder.</h2>
        <p>Need a hand with something else? <a href="/contact">Talk to our travel team.</a></p>
      </div>
      <div className="faq-list">
        {faqs.slice(0, 4).map(([question, answer]) => (
          <details key={question}>
            <summary>{question}<ChevronRight size={18} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function HomePage({ tours, error, loading, apiUrl = '/api' }) {
  const reduceMotion = useReducedMotion()
  const southGoaPhoto = getTravelPhotography('/destinations/goa/south-goa').hero
  const showCataloguePreview = loading || Boolean(error)
  const trustPoints = [
    { icon: ShieldCheck, title: 'Thoughtful planning', copy: 'Trips shaped around what matters to you.' },
    { icon: Headphones, title: 'Real people, here to help', copy: 'Speak directly with our trip-planning team.' },
    { icon: BadgeCheck, title: 'Clear trip details', copy: 'Know what is included before you enquire.' },
    { icon: Sparkles, title: 'Made for discovery', copy: 'Find the places and moments beyond the obvious.' },
  ]

  return (
    <LazyMotion features={domAnimation}>
      <div className="coastal-home">
      <section className="coastal-hero" aria-labelledby="hero-title">
        <div className="coastal-hero-content">
          <div>
            <p className="eyebrow coastal-hero-kicker">Private, family &amp; custom tours</p>
            <h1 id="hero-title">India, at<br />{' '}<em>your pace.</em></h1>
            <p className="coastal-hero-description">Wake up on Kerala’s backwaters, walk through Rajasthan’s fort cities or make for the Himalayan foothills. Tell us what you want to see and we’ll help you plan a route with time to enjoy each stop.</p>
            <div className="home-hero-actions">
              <a className="button button-light" href={packagesPath}>Explore tour packages</a>
              <a className="button button-ghost" href="/destinations-in-india">Find a destination</a>
            </div>
          </div>
        </div>
        <figure className="coastal-hero-photo">
          <img className="coastal-hero-image" src={homeHero.src} alt={homeHero.alt} width={1536} height={1024} fetchPriority="high" />
          <figcaption className="coastal-hero-note">
            <a href="/destinations/kerala/alleppey"><MapPin size={17} aria-hidden="true" /> {homeHero.caption}</a>
            <span>Travel illustration</span>
          </figcaption>
        </figure>
      </section>

      <HomeSupport floating />

      <section className="search-wrap coastal-search-wrap" aria-label="Find a trip" id="trip-search">
        <SearchBar />
      </section>

      <section className="coastal-trust" aria-label="What to expect" id="why-royal-yatra">
        {trustPoints.map(({ icon: Icon, title, copy }) => (
          <div className="coastal-trust-item" key={title}>
            <span className="coastal-trust-icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
            <span><strong>{title}</strong><small>{copy}</small></span>
          </div>
        ))}
      </section>

      <section className="section coastal-destinations" id="destinations">
        <SectionHeading title="Where would you like to go?"
          copy="From mountain towns to coastal villages, find guides with ideas for what to see and how to get there." link="All destinations" href="/destinations-in-india" />
        <div className="coastal-destination-grid">
          {destinations.map((place) => {
            const { hero } = getTravelPhotography(place.href)
            return (
              <m.a className="coastal-destination-card" href={place.href} key={place.name}
                whileHover={reduceMotion ? undefined : { y: -5 }} transition={{ duration: 0.2 }}>
                <img src={hero.src} alt={hero.alt} loading="lazy" />
                <span className="coastal-destination-overlay">
                  <strong>{place.name}</strong>
                  <small>{place.detail}</small>
                </span>
              </m.a>
            )
          })}
        </div>
      </section>

      <section className="section coastal-packages" id="packages">
        <SectionHeading title="Featured tour packages" copy="Compare routes and day-by-day plans before you request a quote." link="All tour packages" href={packagesPath} />
        <FeaturedPackageCards />
      </section>

      <section className="section coastal-live-catalogue">
        <SectionHeading title="Journeys from our catalogue"
          copy={showCataloguePreview
            ? 'Explore sample itineraries and ask our team to confirm current rates and availability.'
            : 'Browse available itineraries, then ask our team about dates and a tailored quote.'}
          link="View all packages" href={packagesPath} />
        <TourGrid tours={showCataloguePreview ? publishedCatalogue : tours} limit={3} showLiveDetails={!showCataloguePreview} />
      </section>

      <section className="section coastal-experiences" id="travel-experiences">
        <SectionHeading title="Travel your way" />
        <div className="coastal-experience-grid">
          {travelExperiences.map((experience) => (
            <a className="coastal-experience-card" href={experience.href} key={experience.title}>
              <img src={imageUrl(experience.image, 880)} alt="" loading="lazy" />
              <span className="coastal-experience-copy"><strong>{experience.title}</strong><span>{experience.copy}</span></span>
            </a>
          ))}
        </div>
      </section>

      <section className="section home-destinations coastal-regions">
        <figure className="home-destination-spotlight">
          <a className="home-destination-photo" href="/destinations/goa/south-goa">
            <img src={southGoaPhoto.src} alt={southGoaPhoto.alt} loading="lazy" />
            <span>{southGoaPhoto.caption}</span>
          </a>
          <PhotoCredit credit={southGoaPhoto.credit} className="home-destination-credit" />
        </figure>
        <div className="home-destination-copy">
          <h2>Explore India<br /><em>by region.</em></h2>
          <p>Start with a coast, city or hill country you want to spend time in. The regional guides connect nearby stops so you can build a route at your pace.</p>
          <nav className="home-region-links" aria-label="Regions of India">
            {destinationRegions.map((region) => (
              <a key={region.slug} href={destinationRegionPath(region)}>{region.name}</a>
            ))}
          </nav>
          <a className="text-link" href="/destinations-in-india">See all destinations</a>
        </div>
      </section>

      <section className="section coastal-services" id="travel-services">
        <SectionHeading title="Help with the details" copy="Arrange a stay, a local transfer or a day of guided sightseeing." />
        <div className="service-highlight-grid">
          {serviceHighlights.map((service) => (
            <a className="service-highlight-card" href={service.href} key={service.title}>
              <img src={getTravelPhotography(service.href).hero.src} alt="" loading="lazy" />
              <span className="service-highlight-copy"><strong>{service.title}</strong><span>{service.detail}</span></span>
            </a>
          ))}
        </div>
      </section>

      <section className="section coastal-offers" id="seasonal-journeys">
        <SectionHeading title="Seasonal journey ideas" />
        <div className="coastal-offer-grid">
          {seasonalJourneys.map((journey) => (
            <a className="coastal-offer-card" href={'/contact?destination=' + encodeURIComponent(journey.destination) + '&request=' + encodeURIComponent('Ask about seasonal travel dates')} key={journey.title}>
              <img src={imageUrl(journey.image, 800)} alt="" loading="lazy" />
              <span className="coastal-offer-copy"><small>{journey.season}</small><strong>{journey.title}</strong><span>Ask about availability</span></span>
            </a>
          ))}
        </div>
      </section>

      <section className="section coastal-international">
        <SectionHeading title="International tours" copy="Explore Asia, the Middle East and Europe." link="All international destinations" href={internationalPath} />
        <div className="world-destinations">
          {internationalDestinations.map((place) => {
            const { hero } = getTravelPhotography(place.path)
            return (
              <a href={place.path} key={place.path}>
                <img src={hero.src} alt={hero.alt} loading="lazy" />
                <span>{place.title}</span>
              </a>
            )
          })}
        </div>
      </section>

      <section className="section coastal-testimonials" id="traveller-stories">
        <div className="coastal-testimonial-intro">
          <h2>Travelled with us?</h2>
          <p>Tell us about your trip, from what worked well to what we could improve.</p>
        </div>
        <a className="button button-ghost" href="/contact?request=Share%20traveller%20feedback">Share feedback</a>
      </section>

      <section className="section coastal-gallery">
        <SectionHeading title="Postcards from the road" link="Browse destinations" href="/destinations-in-india" />
        <div className="coastal-gallery-grid">
          {galleryRoutes.map((path) => {
            const { hero } = getTravelPhotography(path)
            return (
              <figure key={path}>
                <a href={path} aria-label={'Explore ' + hero.caption}>
                  <img src={hero.src} alt={hero.alt} loading="lazy" />
                </a>
                <PhotoCaption photo={hero} />
              </figure>
            )
          })}
        </div>
      </section>

      <HomeFaqSection />
      <NewsletterSignup apiUrl={apiUrl} />
        <Callout />
      </div>
    </LazyMotion>
  )
}

function Callout() {
  return (
    <section className="callout">
      <div>
        <h2>Let’s plan your trip.</h2>
        <p>Tell us where you want to go, when you’re thinking of travelling and what you’d love to do.</p>
      </div>
      <a className="button button-light" href="/contact">Start an enquiry</a>
    </section>
  )
}

export function DestinationsPage() {
  return (
    <>
      <PageMasthead label="Destinations in India" title="Find your next destination" variant="directory"
        intro="From the Himalaya to the Indian Ocean, find ideas for your next trip." photo={getTravelPhotography('/destinations-in-india').hero} />
      <section className="section page-section">
        <SectionHeading eyebrow="TAKE THE SCENIC ROUTE" title="India, in all its colours" copy="Pick a place to begin. We'll help you find everything that comes after." />
        <div className="destination-grid destination-grid-large">
          {destinations.map((place, index) => <DestinationCard key={place.name} place={place} index={index} />)}
        </div>
      </section>
      <Callout />
    </>
  )
}

const packageTopicPaths = new Set([...priorityTourPackagePages, ...featuredTourPackages].map(({ path }) => path))

export function ToursPage({ tours, error, loading, search }) {
  const destination = search.get('destination')
  const normalizedDestination = destination?.trim().toLowerCase()
  const visibleTours = destination
    ? tours.filter((tour) => {
      const details = (tour.region + ' ' + tour.name).toLowerCase()
      return details.includes(normalizedDestination) ||
        normalizedDestination.split(/\s+/).some((term) => term.length > 3 && details.includes(term))
    })
    : tours
  const page = findTravelPage(packagesPath)
  const { hero, gallery } = getTravelPhotography(page.path)
  const relatedTrips = page.links.filter((path) => !packageTopicPaths.has(path)).map(findTravelPage)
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
  contents.push(['package-topics', 'Travel styles'])

  const catalogue = (
    <section className="section published-journeys" id="published-journeys">
      <SectionHeading title={destination ? 'Journeys in ' + destination : 'Explore our itineraries'} />
      {!browsing && (
        <div className="filter-note filter-actions">
          <a href={packagesPath}>Clear search</a>
          <a href={'/contact?' + enquiryQuery.toString()}>Enquire about this trip</a>
        </div>
      )}
      <TourGrid tours={visibleTours} error={error} loading={loading} />
    </section>
  )

  return (
    <article className="tours-catalogue">
      <Breadcrumbs page={page} />
      <PageMasthead label="Tours across India" title={page.title} intro={page.description} photo={hero} variant="tour">
        <div className="travel-masthead-actions">
          <a className="button button-light" href={browsing ? '#featured-packages' : '#published-journeys'}>
            {browsing ? 'Browse itineraries' : 'View your results'}
          </a>
        </div>
      </PageMasthead>
      <PageContents links={contents} />
      {!browsing && catalogue}
      <section className="section coastal-packages catalogue-featured" id="featured-packages">
        <SectionHeading title="Featured itineraries" copy="See where each itinerary goes and how to spend your time along the way." />
        <FeaturedPackageCards />
      </section>
      {browsing && catalogue}
      <TravelGallery photos={gallery} title="What kind of trip are you looking for?"
        copy="The places below work well as starting points for heritage, backwater or hill-country trips. Compare the travel days and overnight stops as you look through the itineraries." />
      <section className="section travel-links-section package-topics-section" id="package-topics" aria-labelledby="package-topics-heading">
        <h2 id="package-topics-heading">Browse by travel style</h2>
        <nav className="category-links" aria-label="Other India tour packages">
          {relatedTrips.map(({ path, title }) => <a key={path} href={path}>{title}</a>)}
        </nav>
        <div className="travel-links package-topic-grid">
          {priorityTourPackagePages.slice(1).map(({ path, title }) => (
            <a key={path} href={path}><strong>{title}</strong></a>
          ))}
        </div>
      </section>
      <Callout />
    </article>
  )
}

export function AboutPage() {
  const { hero, gallery } = getTravelPhotography('/about')
  const leaders = [
    {
      name: 'Anshika Yadav',
      role: 'Founder',
      image: getAssetFromFolder('companyfounder'),
      alt: 'Founder Anshika Yadav',
      description: 'Founded Royal Yatri to make it easier for travellers to experience India through personal, thoughtfully planned journeys.',
    },
    {
      name: 'Mukesh Yadav',
      role: 'Chief Executive Officer',
      image: getAssetFromFolder('companyCeo'),
      alt: 'CEO Mukesh Yadav',
      description: 'Leads Royal Yatri and helps the team turn each traveller’s ideas into clear, well-organised trip plans.',
    },
  ]

  return (
    <article className="about-page">
      <PageMasthead label="About Royal Yatri" title={<>Meet your India <em>travel team.</em></>}
        intro="Royal Yatri helps travellers plan India trips around the places they’re curious about and the way they like to travel." photo={hero} variant="service">
        <div className="travel-masthead-actions"><a className="button button-dark" href="#leadership">Meet the team</a></div>
      </PageMasthead>
      <PageContents links={[['our-story', 'Our story'], ['leadership', 'Leadership'], ['our-approach', 'Our approach']]} />
      <section className="story-section about-story" id="our-story">
        <TravelPhoto className="about-story-photo" photo={gallery[0]} detail />
        <div className="story-copy">
          <h2>How we plan <em>your trip.</em></h2>
          <p>Royal Yatri started with a simple idea: travel should open doors, not just tick boxes. Today, we bring together local hosts, thoughtful planners and travellers ready to look a little closer.</p>
          <p>A guided walk through Jaipur’s old city is a good example. We can plan time for the architecture, the markets and a chai stop, and work out which other sights fit comfortably into the same day.</p>
          <a className="text-link" href="/contact">Plan a trip with us</a>
        </div>
      </section>
      <section className="section leadership-section" id="leadership" aria-labelledby="leadership-heading">
        <div className="section-heading">
          <div><h2 id="leadership-heading">Meet our leadership</h2>
            <p>Royal Yatri is shaped by the people who lead it and the travellers whose stories bring each journey to life.</p></div>
        </div>
        <div className="leadership-grid">
          {leaders.map((leader) => (
            <article className="leadership-card" key={leader.name}>
              <img src={leader.image} alt={leader.alt} loading="lazy" />
              <div><span className="eyebrow">{leader.role}</span><h3>{leader.name}</h3><p>{leader.description}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section className="values-strip" id="our-approach" aria-label="Our approach">
        <div><strong>Local first</strong><span>Meet the people who make a place.</span></div>
        <div><strong>Thoughtful always</strong><span>Good for you, kinder to the places you visit.</span></div>
        <div><strong>Made for you</strong><span>Just good conversations.</span></div>
      </section>
      <Callout />
    </article>
  )
}

export function ContactPage({ search }) {
  const { hero, gallery } = getTravelPhotography('/contact')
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
    ['Tour', search.get('tour')],
    ['Preferred month', search.get('month')],
    ['Travel date', search.get('date')],
    ['Travellers', search.get('travellers')],
  ].filter(([, value]) => value).map(([label, value]) => label + ' - ' + value.slice(0, 160)).join('\n')
  const [status, setStatus] = React.useState('idle')
  const [message, setMessage] = React.useState('')

  function submitEnquiry(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const enquiry = Object.fromEntries(formData)
    setStatus('submitting')
    setMessage('')
    const whatsappMessage = [
      'Hello Royal Yatri! I want to plan a trip.',
      '',
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `Phone: ${enquiry.phone}`,
      `Number of tourists: ${enquiry.tourists}`,
      `Travelling from: ${enquiry.from}`,
      `Travelling to: ${enquiry.destination}`,
      '',
      `Trip message: ${enquiry.message}`,
    ].join('\n')
    const whatsappUrl = `https://wa.me/${supportWhatsAppNumber.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    setStatus('success')
    setMessage('Your trip details are ready in WhatsApp. Send the message to complete your enquiry.')
    form.reset()
  }

  return (
    <article className="contact-page">
      <PageMasthead label="Contact Royal Yatri" title={<>Plan your <em>India trip.</em></>}
        intro="Send us your travel dates, the places you have in mind and who’s coming. We’ll help you work out a route, stays and transfers for your group." photo={hero} variant="service">
        <div className="travel-masthead-actions">
          <a className="button button-dark" href="#enquiry">Send an enquiry</a>
          <a className="button button-ghost" href={supportWhatsAppUrl} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
        </div>
      </PageMasthead>
      <section className="section contact-section" id="enquiry">
        <div className="contact-intro">
          <h2>Contact details</h2>
          <p>A rough idea is enough to get started. Tell us where you’ll arrive, how long you have and which stops matter most to you. Include any room, dietary or accessibility needs that would affect the plans.</p>
          <div className="contact-detail"><span>EMAIL</span><a href={supportEmailUrl}>{supportEmail}</a></div>
          <div className="contact-detail">
            <span>WHATSAPP</span>
            <a href={supportWhatsAppUrl} target="_blank" rel="noopener noreferrer">Message us at {supportWhatsAppNumber}</a>
          </div>
          <div className="contact-detail"><span>OFFICE HOURS</span><strong>Monday to Saturday, 9am&ndash;6pm IST</strong></div>
        </div>
        <form className="contact-form" aria-labelledby="enquiry-heading" onSubmit={submitEnquiry}>
          <h2 id="enquiry-heading">Tell us about your trip</h2>
          <div className="form-row">
            <label>Your name<input name="name" autoComplete="name" required minLength="2" maxLength="80" placeholder="Full name" /></label>
            <label>Email address<input name="email" type="email" autoComplete="email" defaultValue={email} required maxLength="254" placeholder="you@example.com" /></label>
          </div>
          <div className="form-row">
            <label>Phone number<input name="phone" type="tel" autoComplete="tel" required minLength="7" maxLength="24" pattern="[+()0-9\s.-]{7,24}" placeholder="+91 98765 43210" /></label>
            <label>Number of tourists<input name="tourists" type="number" min="1" max="100" step="1" required placeholder="2" /></label>
          </div>
          <div className="form-row">
            <label>Travelling from (starting place)<input name="from" defaultValue={travellingFrom} required minLength="2" maxLength="100" placeholder="Your city or airport" /></label>
            <label>Travelling to (destination)
              <input name="destination" list="trip-destinations" defaultValue={destination} required minLength="2" maxLength="100" placeholder="Where do you want to go?" />
              <datalist id="trip-destinations">
                {places.map((place) => <option key={place} value={place} />)}
              </datalist>
            </label>
          </div>
          <label>Type your trip message
            <textarea name="message" defaultValue={draft} rows="5" required minLength="10" maxLength="2000"
              placeholder="Share travel dates, trip duration, preferred hotels, budget and any special requirements." />
          </label>
          {message && <p className={'form-message form-message-' + (status === 'error' ? 'error' : 'success')} role="status">{message}</p>}
          <button className="button button-dark form-submit" type="submit" disabled={status === 'submitting'}>
            {status === 'submitting' ? 'Opening WhatsApp…' : 'Send enquiry on WhatsApp'}
          </button>
          <small className="form-privacy">Your details are only used to help plan your trip.</small>
        </form>
      </section>
      <TravelGallery photos={gallery} title="Questions about an existing booking?"
        copy="Have your booking reference handy when you email or message the team about an itinerary or transfer you’ve already arranged." />
    </article>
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
    <article className="faq-page">
      <PageMasthead label="Trip planning help" title={<>India tour <em>planning FAQs.</em></>}
        intro="Find answers about custom itineraries, private travel, what packages include and how to confirm your booking." photo={hero} variant="service">
        <div className="travel-masthead-actions"><a className="button button-dark" href="#trip-questions">Browse questions</a></div>
      </PageMasthead>
      <section className="section faq-section" id="trip-questions">
        <div className="faq-heading">
          <h2>Common questions</h2>
          <p>Can't find what you're looking for? <a href="/contact">Talk to a real person.</a></p>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer]) => (
            <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>
          ))}
        </div>
      </section>
      <TravelGallery photos={gallery} title="Details to check before you book"
        copy="Once you’ve chosen a route, check where each transfer begins and what facilities are included with your stay." />
      <Callout />
    </article>
  )
}

export function NotFoundPage() {
  return (
    <PageMasthead title={<>Page <em>not found.</em></>} variant="service"
      intro="Start from the homepage to browse destinations and tour packages." photo={getTravelPhotography('/404').hero}>
      <div className="travel-masthead-actions">
        <a className="button button-dark" href="/">Back to homepage</a>
      </div>
    </PageMasthead>
  )
}
