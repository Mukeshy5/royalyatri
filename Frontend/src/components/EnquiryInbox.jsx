import { useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Copy, Hotel, Inbox, LockKeyhole,
  Mail, MapPin, MessageSquareText, Phone, RefreshCw, Search, Trash2, Users,
} from 'lucide-react'
import { enquiryType, formatMessage, messagePreview } from './enquiryMessage.js'
import '../css/enquiry-inbox.css'

const statuses = ['new', 'contacted', 'quoted', 'converted', 'closed']
const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1)
const shortDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
const fullDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })
const stayDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })
const initials = (value) => value.split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join('').toUpperCase()

function subject(enquiry) {
  const type = enquiryType(enquiry)
  if (type === 'Newsletter') return 'Newsletter subscription'
  if (type === 'Hotel') return enquiry.hotelStay?.hotel?.replaceAll('-', ' ') || enquiry.destination || 'Hotel booking'
  return [enquiry.travellingFrom, enquiry.destination].filter(Boolean).join(' → ') || 'Trip enquiry'
}

function matchesSearch(enquiry, needle) {
  return !needle || [
    enquiry.name, enquiry.email, enquiry.phone, enquiry.destination, enquiry.travellingFrom,
    enquiry.hotelAddress, enquiry.hotelStay?.hotel, enquiry.hotelStay?.market, enquiry.message, enquiry.adminNote,
  ].some((value) => value?.toLowerCase().includes(needle))
}

function TravellerMessage({ enquiry }) {
  const { fields, text } = formatMessage(enquiry)
  const [copyState, setCopyState] = useState('')
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(enquiry.message)
      setCopyState('Copied')
    } catch {
      setCopyState('Select the text to copy')
    }
  }

  return <section className="eq-message">
    <div className="eq-section-heading">
      <h3><MessageSquareText size={17} />{enquiryType(enquiry) === 'Newsletter' ? 'Subscription request' : 'Traveller message'}</h3>
      <button type="button" onClick={copyMessage} aria-label="Copy original message" aria-live="polite">
        {copyState === 'Copied' ? <Check size={15} /> : <Copy size={15} />}{copyState || 'Copy'}
      </button>
    </div>
    <div className="eq-message-body">
      {fields.length > 0 && <dl>{fields.map(([label, value], index) => (
        <div key={index}><dt>{label}</dt><dd dir="auto">{value}</dd></div>
      ))}</dl>}
      {text && <p dir="auto">{text}</p>}
      {!fields.length && !text && <p>No message provided.</p>}
    </div>
  </section>
}

function TripInfo({ enquiry }) {
  const { travellingFrom, destination, tourists, hotelStay: stay, hotelAddress, priceSnapshot: price } = enquiry
  const count = tourists || stay?.guests
  const showAddress = hotelAddress && enquiry.message !== 'Hotel booking enquiry for: ' + hotelAddress
  if (!travellingFrom && !destination && !count && !stay && !showAddress && !price) return null
  return <section className="eq-trip" aria-label="Trip details">
    <div className="eq-route">
      {(travellingFrom || destination) && <strong><MapPin size={16} />
        {travellingFrom && <span>{destination ? travellingFrom : 'From ' + travellingFrom}</span>}
        {travellingFrom && destination && <ArrowRight size={15} />}
        {destination && <span>{destination}</span>}
      </strong>}
      {count && <span><Users size={15} /> {count} {count === 1 ? 'traveller' : 'travellers'}</span>}
    </div>
    {showAddress && <p>Hotel address · {hotelAddress}</p>}
    {stay && <p><Hotel size={15} /> {[
      (stay.hotel || stay.market)?.replaceAll('-', ' '),
      stay.rooms && stay.rooms + (stay.rooms === 1 ? ' room' : ' rooms'),
      stay.checkIn && stay.checkOut && stayDate.format(new Date(stay.checkIn)) + ' – ' + stayDate.format(new Date(stay.checkOut)),
    ].filter(Boolean).join(' · ')}</p>}
    {price && <p>Indicative price · {price.displayCurrency} {price.displayAmount.toLocaleString('en-IN', {
      minimumFractionDigits: 2, maximumFractionDigits: 2,
    })} · {price.catalogueId}{price.rateDate && ' · ' + price.rateDate}</p>}
  </section>
}

function EnquiryDetail({ enquiry, onUpdate, onDelete, onBack }) {
  const [draft, setDraft] = useState(null)
  const [savingNote, setSavingNote] = useState(false)
  const [saved, setSaved] = useState(false)
  const [changingStatus, setChangingStatus] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const note = draft ?? enquiry.adminNote ?? ''
  const changed = note.trim() !== (enquiry.adminNote ?? '')
  const type = enquiryType(enquiry)
  async function saveNote() {
    if (!changed || savingNote) return
    setSavingNote(true)
    if (await onUpdate(enquiry._id, 'adminNote', note)) {
      setDraft(null)
      setSaved(true)
    }
    setSavingNote(false)
  }
  async function changeStatus(status) {
    setChangingStatus(true)
    await onUpdate(enquiry._id, 'status', status)
    setChangingStatus(false)
  }

  return <article className="eq-detail" aria-label={'Enquiry from ' + enquiry.name}>
    <button className="eq-back" onClick={onBack}><ArrowLeft size={16} /> All enquiries</button>
    <header>
      <span className="eq-avatar">{initials(enquiry.name)}</span>
      <div className="eq-person">
        <h2 dir="auto">{enquiry.name}</h2>
        <p>{type}{type !== 'Newsletter' && ' enquiry'} · <time dateTime={enquiry.createdAt}>{fullDate.format(new Date(enquiry.createdAt))} IST</time></p>
      </div>
      <label className={'eq-status-select status-' + enquiry.status}>
        <select aria-label={'Status for ' + enquiry.name} value={enquiry.status} disabled={changingStatus || deleting}
          onChange={(event) => changeStatus(event.target.value)}>
          {statuses.map((status) => <option key={status} value={status}>{capitalize(status)}</option>)}
        </select><ChevronDown size={15} />
      </label>
    </header>
    <div className="eq-contacts">
      <a href={'mailto:' + encodeURIComponent(enquiry.email).replace('%40', '@')}><Mail size={15} />{enquiry.email}</a>
      {enquiry.phone && <a href={'tel:' + enquiry.phone.replace(/[^+\d]/g, '')}><Phone size={15} />{enquiry.phone}</a>}
    </div>
    <TripInfo enquiry={enquiry} />
    <TravellerMessage enquiry={enquiry} />
    <section className="eq-private">
      <div className="eq-section-heading">
        <h3><LockKeyhole size={15} /><label htmlFor="eq-note">Internal note</label></h3>
        <span role="status">{savingNote ? 'Saving…' : changed ? 'Saves on leaving the field' : saved ? 'Saved' : 'Admins only'}</span>
      </div>
      <textarea id="eq-note" placeholder="Add a follow-up reminder or a booking update…" maxLength={1000}
        rows={3} readOnly={savingNote} value={note} onChange={(event) => { setDraft(event.target.value); setSaved(false) }}
        onBlur={saveNote} />
    </section>
    <footer>
      <span>{note.length} / 1,000</span>
      <button aria-label={'Delete enquiry from ' + enquiry.name} disabled={deleting || changingStatus}
        onClick={async () => { setDeleting(true); await onDelete(enquiry); setDeleting(false) }}>
        <Trash2 size={15} /> Delete enquiry</button>
    </footer>
  </article>
}

export default function EnquiryInbox({ enquiries, loading, onRefresh, onUpdate, onDelete }) {
  const [status, setStatus] = useState('all')
  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [oldest, setOldest] = useState(false)
  const [openedId, setOpenedId] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const inbox = useRef(null)
  const list = useRef(null)

  const matches = useMemo(() => {
    const needle = query.toLowerCase().trim()
    return enquiries.filter((item) => (type === 'all' || type === enquiryType(item)) && matchesSearch(item, needle))
  }, [enquiries, query, type])
  const visible = useMemo(() => {
    const results = matches.filter((item) => status === 'all' || item.status === status)
    return oldest ? results.reverse() : results
  }, [matches, status, oldest])
  const selected = visible.find((item) => item._id === openedId)
  const current = selected || visible[0]

  function resetSelection() {
    setOpenedId('')
    if (list.current) list.current.scrollTop = 0
  }
  function open(id) {
    setOpenedId(id)
    if (inbox.current.getBoundingClientRect().top < 0) inbox.current.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
  function clearFilters() {
    setQuery('')
    setStatus('all')
    setType('all')
    resetSelection()
  }

  return <section ref={inbox} className={'eq-inbox' + (selected ? ' is-reading' : '')} aria-label="Enquiry inbox">
    <div className="eq-bar">
      <div className="eq-filters" role="group" aria-label="Filter by status">
        {['all', ...statuses].map((key) => (
          <button key={key} aria-pressed={status === key} onClick={() => { setStatus(key); resetSelection() }}>
            {capitalize(key)}<span>{key === 'all' ? matches.length : matches.filter((item) => item.status === key).length}</span>
          </button>
        ))}
      </div>
      <button className="eq-refresh" disabled={refreshing || loading} aria-label="Refresh enquiries"
        onClick={async () => { setRefreshing(true); await onRefresh(); setRefreshing(false) }}>
        <RefreshCw size={15} /> {refreshing ? 'Refreshing…' : 'Refresh'}
      </button>
    </div>
    {loading ? <p className="admin-empty">Loading enquiries…</p> : !enquiries.length ? (
      <div className="eq-empty" role="status">
        <Inbox size={34} /><h2>Your inbox is empty</h2>
        <p>New trip requests, hotel enquiries and newsletter sign-ups will appear here.</p>
      </div>
    ) : <div className="eq-columns">
      <aside className="eq-queue" aria-label="Enquiries">
        <div className="eq-tools">
          <label className="admin-search"><Search size={17} />
            <input type="search" aria-label="Search enquiries" value={query} placeholder="Search name, phone or message"
              onChange={(event) => { setQuery(event.target.value); resetSelection() }} />
          </label>
          <div>
            <select aria-label="Enquiry type" value={type} onChange={(event) => { setType(event.target.value); resetSelection() }}>
              <option value="all">All types</option>
              {['Trip', 'Hotel', 'Newsletter'].map((name) => <option key={name}>{name}</option>)}
            </select>
            <select aria-label="Sort enquiries" value={oldest ? 'oldest' : 'newest'}
              onChange={(event) => { setOldest(event.target.value === 'oldest'); resetSelection() }}>
              <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
        <div className="eq-list" ref={list}>
          {visible.map((item) => (
            <button key={item._id} className={'eq-item' + (item === current ? ' is-selected' : '')}
              onClick={() => open(item._id)} aria-current={item === current ? 'true' : undefined}>
              <span className="eq-item-top"><strong dir="auto">{item.name}</strong>
                <time dateTime={item.createdAt}>{shortDate.format(new Date(item.createdAt))}</time></span>
              <span className="eq-subject">{subject(item)}</span>
              <span className="eq-preview" dir="auto">{messagePreview(item)}</span>
              <span className="eq-item-bottom">
                <span className={'eq-badge status-' + item.status}>{capitalize(item.status)}</span>
                {enquiryType(item)}
                {item.adminNote && <LockKeyhole size={13} aria-label="Has internal note" />}
              </span>
            </button>
          ))}
        </div>
      </aside>
      {current ? <EnquiryDetail key={current._id} enquiry={current} onUpdate={onUpdate} onDelete={onDelete} onBack={() => open('')} />
        : <div className="eq-empty" role="status">
          <Inbox size={34} /><h2>No matching enquiries</h2>
          <button onClick={clearFilters}>Clear filters</button>
        </div>}
    </div>}
  </section>
}
