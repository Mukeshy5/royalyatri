import { useRef, useState } from 'react'
import { Local, useLocalization } from '../../i18n/Localized.jsx'
import { submitEnquiry } from '../../services/api.js'
import { trackLead } from '../../services/analytics.js'
import { hotelAmenities, hotelBookingPath, hotelCategories, hotelMarkets } from '../../seo/hotelPages.js'
import { findTravelPage } from '../../seo/travelPages.js'
import { getTravelPhotography } from '../../travelPhotography.js'
import Breadcrumbs from './Breadcrumbs.jsx'
import { PageContents, PageMasthead } from './PageMasthead.jsx'
import { TravelGallery } from './TravelPhoto.jsx'

const todayInIndia = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date())

function enquiryLink(filters, hotel) {
  const params = new URLSearchParams({ request: 'Hotel stay', hotelRequest: '1' })
  const market = hotel?.market ?? filters.get('market')
  const destination = hotel?.city ?? hotelMarkets.find((entry) => entry.market === market)?.name
  if (destination) params.set('destination', destination)
  if (market) params.set('market', market)
  if (hotel) {
    params.set('hotel', hotel.slug)
    params.set('property', hotel.name)
  }
  for (const key of ['checkIn', 'checkOut', 'rooms', 'guests']) {
    if (filters.get(key)) params.set(key, filters.get(key))
  }
  return '/contact?' + params + '#enquiry'
}

function HotelFacts({ hotel }) {
  const { rating, classification } = hotel
  return (
    <>
      <Local.p>{[hotel.locality, hotel.city, hotel.region].join(' · ')}</Local.p>
      <ul className="hotel-tags">
        {hotel.categories.map((key) => <Local.li key={key}>{hotelCategories[key]}</Local.li>)}
        {hotel.amenities?.map((key) => <Local.li key={key}>{hotelAmenities[key]}</Local.li>)}
      </ul>
      {classification && (!classification.validThrough || classification.validThrough >= todayInIndia()) &&
        <Local.p>Official class: {classification.stars} ★ · <Local.a href={classification.url}>{classification.authority}</Local.a></Local.p>}
      {rating && <Local.p>Guest rating: {rating.score}/5 · {rating.count} reviews on <Local.a href={rating.url}>{rating.source}</Local.a></Local.p>}
    </>
  )
}

function HotelEnquiryForm({ apiUrl }) {
  const { language } = useLocalization()
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const submitting = useRef(false)

  async function submit(event) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    submitting.current = true
    setStatus('submitting')
    setMessage('')

    try {
      await submitEnquiry(apiUrl, {
        name: values.name,
        email: values.email,
        phone: values.phone,
        destination: 'Hotel booking',
        hotelAddress: values.hotelAddress,
        message: 'Hotel booking enquiry for: ' + values.hotelAddress,
        language,
      })
      trackLead('hotel_enquiry')
      setStatus('success')
      setMessage('Thank you. Your hotel enquiry has been sent to our travel team.')
      form.reset()
    } catch (error) {
      setStatus('error')
      setMessage(error.fields ? Object.values(error.fields)[0] : error.message || 'We could not send your enquiry. Please try again.')
    } finally {
      submitting.current = false
    }
  }

  return (
    <Local.section className="section hotel-enquiry" id="hotel-enquiry" aria-labelledby="hotel-enquiry-heading">
      <Local.h2 id="hotel-enquiry-heading">Hotel booking enquiry</Local.h2>
      <Local.p>Share your contact details and the hotel address. Our travel team will follow up with you.</Local.p>
      <Local.form className="hotel-enquiry-form" onSubmit={submit}>
        <Local.label>Your name
          <Local.input name="name" autoComplete="name" required minLength="2" maxLength="80" />
        </Local.label>
        <Local.label>Email address
          <Local.input name="email" type="email" autoComplete="email" required maxLength="254" />
        </Local.label>
        <Local.label>Contact number
          <Local.input name="phone" type="tel" autoComplete="tel" required minLength="7" maxLength="24"
            pattern="[+()0-9 .-]{7,24}" />
        </Local.label>
        <Local.label>Hotel address
          <Local.textarea name="hotelAddress" autoComplete="street-address" required minLength="5" maxLength="300" rows="3" />
        </Local.label>
        {message && <Local.p className={'form-message form-message-' + status} role="status">{message}</Local.p>}
        <Local.button className="button button-dark" type="submit" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Sending enquiry…' : 'Send enquiry'}
        </Local.button>
      </Local.form>
    </Local.section>
  )
}

function HotelLinks({ title, paths, id }) {
  return (
    <Local.section className="section travel-links-section" id={id}>
      <Local.h2>{title}</Local.h2>
      <div className="travel-links">
        {paths.map((path) => {
          const link = findTravelPage(path)
          return link && <Local.a href={path} key={path}><Local.strong>{link.title}</Local.strong></Local.a>
        })}
      </div>
    </Local.section>
  )
}

export default function HotelPage({ page, apiUrl }) {
  const { hero, gallery } = getTravelPhotography(page.photoPath)
  const hasSearch = page.pageType === 'hotel-directory'
  const property = page.hotel
  const showDestinations = hasSearch && !page.search
  return (
    <Local.article className="hotel-page">
      <Breadcrumbs page={page} />
      <PageMasthead title={page.title} intro={page.intro} photo={hero} variant="service">
        <div className="travel-masthead-actions">
          {property ? <>
            <Local.a className="button button-dark" href={property.website}>Visit hotel website</Local.a>
            <Local.a className="button button-ghost" href={enquiryLink(new URLSearchParams(), property)}>Request a hotel quote</Local.a>
          </> : <Local.a className="button button-dark" href={hasSearch ? '#hotel-enquiry' : hotelBookingPath + '#hotel-enquiry'}>
            Send a hotel enquiry
          </Local.a>}
        </div>
      </PageMasthead>
      {property ? <Local.section className="section hotel-property" aria-labelledby="hotel-details-heading">
        <Local.h2 id="hotel-details-heading">Location and facilities</Local.h2>
        <HotelFacts hotel={property} />
        <Local.p>Confirm your room, rate and cancellation terms directly with the hotel.</Local.p>
      </Local.section> : <>
        <PageContents links={[
          ...(hasSearch ? [['hotel-enquiry', 'Hotel booking enquiry']] : []),
          ...(showDestinations ? [['hotel-destinations', 'Destinations']] : []),
          ['where-to-stay', page.search?.market ? 'Where to stay' : 'Planning your stay'], ['hotel-questions', 'FAQs'],
        ]} />
        {hasSearch && <HotelEnquiryForm apiUrl={apiUrl} />}
        {showDestinations && <HotelLinks id="hotel-destinations" title="Browse hotels by destination"
          paths={hotelMarkets.map(({ market }) => '/hotels-in-' + market)} />}
        <Local.section className="section travel-planning-section" id="where-to-stay">
          <Local.h2>{page.search?.market ? 'Where to stay' : 'Planning your stay'}</Local.h2>
          <div className="planning-detail-grid">
            {page.sections.map(([title, detail]) => <Local.article key={title}><Local.h3>{title}</Local.h3><Local.p>{detail}</Local.p></Local.article>)}
          </div>
          {page.attractions && <div className="hotel-attractions">
            <Local.h3>Nearby attractions</Local.h3>
            <Local.ul>{page.attractions.map((name) => <Local.li key={name}>{name}</Local.li>)}</Local.ul>
          </div>}
        </Local.section>
        {page.attractions && page.photoPath !== hotelBookingPath &&
          <TravelGallery photos={gallery.slice(0, 1)} title="Explore the area" />}
        <Local.section className="section travel-planning-section hotel-questions" id="hotel-questions">
          <Local.h2>Frequently asked questions</Local.h2>
          {page.faqs.map(([question, answer]) => <Local.details key={question}>
            <Local.summary>{question}</Local.summary><Local.p>{answer}</Local.p>
          </Local.details>)}
        </Local.section>
      </>}
      <HotelLinks id="hotel-related" title="Plan the rest of your trip" paths={page.links} />
    </Local.article>
  )
}
