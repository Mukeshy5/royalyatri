import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, BookOpenText, CalendarDays, ChevronRight, Compass,
  ContactRound, Eye, EyeOff, FileText, Globe, LogOut, Map, MapPin, Menu, Plus, Receipt, Search,
  Trash2, UserPlus, Users, X,
} from 'lucide-react'
import {
  adminLogin,
  adminLogout,
  adminRequest,
  adminSession,
  createAdminAccount,
  deleteAdminAccount as removeAdminAccount,
  updateAdminAccount,
} from '../services/api.js'
import InvoiceBuilder from './InvoiceBuilder.jsx'
import InvoiceManagement from './InvoiceManagement.jsx'
import InternationalAdmin from './InternationalAdmin.jsx'
import TourismAdmin from './TourismAdmin.jsx'
import NotesPoint from './NotesPoint.jsx'
import '../css/admin.css'

const sections = {
  enquiries: [Users, 'Enquiries', 'Review trip requests, follow up and update each traveller’s status.'],
  agents: [ContactRound, 'Agents', 'Find contacts and open an agent’s account in NotesPoint.'],
  notes: [BookOpenText, 'NotesPoint', 'Keep notes, track agent balances and print payment slips.'],
  billing: [Receipt, 'Invoices', 'Create branded client invoices and track payments.'],
  invoices: [FileText, 'Documents', 'Design A4 documents or review existing invoices.'],
  international: [Globe, 'International', 'Manage website languages, currency display and search metadata.'],
  tourism: [Map, 'Tourism SEO', 'Edit destinations, temples, seasonal collections and travel guides.'],
  users: [UserPlus, 'Users', 'Manage administrator access and review account requests.'],
}

function AdminBrand() {
  return <a className="admin-brand" href="/"><Compass size={33} strokeWidth={1.6} />
    <span>Royal Yatri<small>Admin workspace</small></span></a>
}

const enquiryStatuses = ['new', 'contacted', 'quoted', 'converted', 'closed']
const expiredSessionMessage = 'Your admin session has expired. Please sign in again.'
const backendRequiredMessage = 'The admin API and database must be running to sign in or request an account.'
const sessionCheckIntervalMs = 15000

function getAdminErrorMessage(requestError) {
  if (requestError.status === undefined || requestError.status >= 500) return backendRequiredMessage
  if (requestError.status === 401) return expiredSessionMessage
  return requestError.message
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value))
}

function isHotelEnquiry(enquiry) {
  return Boolean(enquiry.hotelAddress || enquiry.hotelStay)
}

export default function AdminPanel({ apiUrl = '/api' }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [sessionChecking, setSessionChecking] = useState(true)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminId, setAdminId] = useState('')
  const [activeTab, setActiveTab] = useState('enquiries')
  const [menuOpen, setMenuOpen] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [workspaceDate] = useState(() => formatDate(new Date()))
  const [agentFilter, setAgentFilter] = useState('')
  const notebookOpen = activeTab === 'notes' || activeTab === 'agents'

  const [enquiries, setEnquiries] = useState([])
  const [invoices, setInvoices] = useState([])
  const [adminUsers, setAdminUsers] = useState([])
  const [adminAccountRequests, setAdminAccountRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [login, setLogin] = useState({ email: '', password: '' })
  const [accountDraft, setAccountDraft] = useState(null)
  const [invoiceDraft, setInvoiceDraft] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  function navigate(tab, agent = '') {
    setActiveTab(tab)
    setAgentFilter(agent)
    setMenuOpen(false)
    setQuery('')
    setNotice('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const invalidateAdminSession = useCallback((message) => {
    setIsAuthenticated(false)
    setMenuOpen(false)
    setAgentFilter('')
    setNotice('')
    setAdminEmail('')
    setAdminId('')
    setEnquiries([])
    setInvoices([])
    setAdminUsers([])
    setAdminAccountRequests([])
    setAccountDraft(null)
    setInvoiceDraft(null)
    setPreview(null)
    setLoading(false)
    setError(message)
  }, [])
  const apiRequest = useCallback(async (path, options = {}) => {
    try {
      return await adminRequest(apiUrl, path, options)
    } catch (requestError) {
      const sessionUnavailable = requestError.status === undefined || requestError.status >= 500
      if (isAuthenticated && (requestError.status === 401 || sessionUnavailable)) {
        const message = getAdminErrorMessage(requestError)
        invalidateAdminSession(message)
        const normalizedError = new Error(message)
        normalizedError.status = requestError.status
        throw normalizedError
      }
      throw requestError
    }
  }, [apiUrl, invalidateAdminSession, isAuthenticated])

  const fetchData = useCallback(async () => {
    const [enquiryResult, invoiceResult, accountResult, requestResult] = await Promise.all([
      apiRequest('/admin/enquiries'),
      apiRequest('/admin/invoices'),
      apiRequest('/admin/accounts'),
      apiRequest('/admin/account-requests'),
    ])
    return {
      enquiries: enquiryResult.data,
      invoices: invoiceResult.data,
      adminUsers: accountResult.data,
      adminAccountRequests: requestResult.data,
    }
  }, [apiRequest])

  const loadData = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const data = await fetchData()
      setEnquiries(data.enquiries)
      setInvoices(data.invoices)
      setAdminUsers(data.adminUsers)
      setAdminAccountRequests(data.adminAccountRequests)
    } catch (requestError) {
      setError(requestError.message || getAdminErrorMessage(requestError))
    }
  }, [fetchData, isAuthenticated])

  useEffect(() => {
    let active = true
    localStorage.removeItem('royalyatri-admin-token')
    localStorage.removeItem('royalyatri-admin-email')
    adminSession(apiUrl)
      .then((result) => {
        if (!active) return
        if (!result?.data?.id || !result?.data?.email) throw new Error(backendRequiredMessage)
        setIsAuthenticated(true)
        setAdminId(result.data.id)
        setAdminEmail(result.data.email)
      })
      .catch((requestError) => {
        if (active && requestError.status !== 401) {
          setError(getAdminErrorMessage(requestError))
        }
      })
      .finally(() => {
        if (active) setSessionChecking(false)
      })
    return () => { active = false }
  }, [apiUrl])

  useEffect(() => {
    if (!isAuthenticated) return undefined
    let active = true
    const validateSession = () => {
      adminSession(apiUrl).catch((requestError) => {
        if (!active) return
        invalidateAdminSession(getAdminErrorMessage(requestError))
      })
    }
    const intervalId = window.setInterval(validateSession, sessionCheckIntervalMs)
    window.addEventListener('focus', validateSession)
    return () => {
      active = false
      window.clearInterval(intervalId)
      window.removeEventListener('focus', validateSession)
    }
  }, [apiUrl, invalidateAdminSession, isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) return undefined
    let active = true
    // This request synchronizes the admin view with server data.
    // oxlint-disable-next-line react/set-state-in-effect
    fetchData()
      .then(({ enquiries: loadedEnquiries, invoices: loadedInvoices, adminUsers: loadedAdminUsers, adminAccountRequests: loadedAdminAccountRequests }) => {
        if (!active) return
        setEnquiries(loadedEnquiries)
        setInvoices(loadedInvoices)
        setAdminUsers(loadedAdminUsers)
        setAdminAccountRequests(loadedAdminAccountRequests)
      })
      .catch((requestError) => {
        if (active) setError(getAdminErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [fetchData, isAuthenticated])

  const filteredEnquiries = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return enquiries
    return enquiries.filter((enquiry) => [
      enquiry.name, enquiry.email, enquiry.phone, enquiry.destination, enquiry.hotelAddress,
      enquiry.hotelStay?.hotel, enquiry.hotelStay?.market, enquiry.message,
    ].some((value) => value?.toLowerCase().includes(needle)))
  }, [enquiries, query])

  const filteredInvoices = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return invoices
    return invoices.filter((invoice) => [
      invoice.invoiceNumber, invoice.customerName, invoice.email, invoice.phone,
    ].some((value) => value?.toLowerCase().includes(needle)))
  }, [invoices, query])

  const filteredAdminUsers = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return adminUsers
    return adminUsers.filter((admin) =>
      [admin.displayName, admin.email].some((value) => value?.toLowerCase().includes(needle)))
  }, [adminUsers, query])

  const filteredAccountRequests = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return adminAccountRequests
    return adminAccountRequests.filter((accountRequest) =>
      [accountRequest.displayName, accountRequest.email, accountRequest.status]
        .some((value) => value?.toLowerCase().includes(needle)))
  }, [adminAccountRequests, query])

  async function submitLogin(event) {
    event.preventDefault()
    let signedIn = false
    setSaving(true)
    setLoading(true)
    setError('')
    try {
      const result = await adminLogin(apiUrl, login)
      if (!result?.data?.id || !result?.data?.email) throw new Error(backendRequiredMessage)
      const session = await adminSession(apiUrl)
      if (session?.data?.id !== result.data.id || session?.data?.email !== result.data.email) {
        throw new Error(backendRequiredMessage)
      }
      setIsAuthenticated(true)
      setAdminId(result.data.id)
      setAdminEmail(result.data.email)
      setError('')
      signedIn = true
      setShowPassword(false)
      setLogin((current) => ({ ...current, password: '' }))
    } catch (requestError) {
      setError(requestError.status === undefined || requestError.status >= 500
        ? backendRequiredMessage
        : requestError.message)
    } finally {
      setSaving(false)
      if (!signedIn) setLoading(false)
    }
  }

  async function signOut() {
    try {
      await adminLogout(apiUrl)
      invalidateAdminSession('')
      navigate('enquiries')
    } catch (requestError) {
      if (requestError.status === undefined || requestError.status >= 500) {
        invalidateAdminSession(backendRequiredMessage)
      } else {
        setError(requestError.message)
      }
    }
  }

  async function updateEnquiry(id, fields) {
    setError('')
    try {
      await apiRequest('/admin/enquiries/' + id, {
        method: 'PATCH',
        body: JSON.stringify(fields),
      })
      setNotice('Enquiry updated.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteEnquiry(enquiry) {
    if (!window.confirm('Delete the enquiry from ' + enquiry.name + '? This cannot be undone.')) return
    setError('')
    try {
      await apiRequest('/admin/enquiries/' + enquiry._id, { method: 'DELETE' })
      setNotice('Enquiry deleted.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteInvoice(invoice) {
    if (!window.confirm('Delete invoice ' + invoice.invoiceNumber + '? This cannot be undone.')) return
    setError('')
    try {
      await apiRequest('/admin/invoices/' + invoice._id, { method: 'DELETE' })
      setNotice('Invoice deleted.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function saveAdminAccount(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const editing = Boolean(accountDraft.id)
      const account = {
        displayName: accountDraft.displayName,
        email: accountDraft.email,
        password: accountDraft.password,
      }
      const result = editing
        ? await updateAdminAccount(apiUrl, accountDraft.id, account)
        : await createAdminAccount(apiUrl, account)
      if (accountDraft.id === adminId) setAdminEmail(result.data.email)
      setAccountDraft(null)
      setNotice(editing ? 'Admin account updated.' : 'Admin account created for ' + result.data.email + '.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteAdminAccount(admin) {
    if (admin.id === adminId) {
      setError('You cannot delete the admin account you are signed in with.')
      return
    }
    if (!window.confirm('Delete admin account ' + admin.email + '? This cannot be undone.')) return
    setError('')
    try {
      await removeAdminAccount(apiUrl, admin.id)
      setNotice('Admin account deleted.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function reviewAdminAccountRequest(accountRequest, decision) {
    setError('')
    setSaving(true)
    try {
      const result = await apiRequest('/admin/account-requests/' + accountRequest.id, {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      })
      setNotice(result.message)
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  if (sessionChecking) {
    return <main className="admin-login-page"><p className="admin-muted">Checking admin session…</p></main>
  }

  if (!isAuthenticated) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-photo" aria-label="Royal Yatri">
          <AdminBrand />
          <span><MapPin size={15} /> City Palace, Jaipur</span>
        </section>
        <form className="admin-login-card" onSubmit={submitLogin}>
          <AdminBrand />
          <p className="admin-eyebrow">ADMIN SIGN IN</p>
          <h1>Welcome back</h1>
          <p className="admin-muted">Sign in to your Royal Yatri workspace.</p>
          {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
          {notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}
          <label>Email address
            <input autoComplete="username" placeholder="name@example.com" type="email" required value={login.email}
              onChange={(event) => setLogin({ ...login, email: event.target.value })} />
          </label>
          <div className="admin-password">
            <label htmlFor="admin-password">Password</label>
            <input id="admin-password" autoComplete="current-password" type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password" required value={login.password}
              onChange={(event) => setLogin({ ...login, password: event.target.value })} />
            <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          <button className="admin-button admin-button-primary" type="submit" disabled={saving}>
            {saving ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} />
          </button>
          <a className="admin-back-link" href="/"><ArrowLeft size={15} /> Back to website</a>
        </form>
      </main>
    )
  }

  const paidTotal = invoices.filter((invoice) => invoice.status === 'paid')
    .reduce((sum, invoice) => sum + invoice.total, 0)
  const pendingCount = enquiries.filter((enquiry) => ['new', 'contacted'].includes(enquiry.status)).length

  const accountRequests = adminAccountRequests.filter((request) => request.status === 'pending').length
  const counts = { enquiries: enquiries.length, invoices: invoices.length,
    billing: invoices.filter((invoice) => invoice.billingVersion === 1).length,
    users: adminUsers.length + (accountRequests ? ' · ' + accountRequests : '') }
  function navItem(tab) {
    const [Icon, label] = sections[tab]
    return <button key={tab} className={'admin-nav-item' + (activeTab === tab ? ' is-active' : '')}
      aria-current={activeTab === tab ? 'page' : undefined} onClick={() => navigate(tab)}>
      <Icon size={18} /> {label}{counts[tab] !== undefined && <span>{counts[tab]}</span>}
    </button>
  }

  return (
    <main className="admin-shell">
      <aside className={'admin-sidebar' + (menuOpen ? ' is-open' : '')}>
        <AdminBrand />
        <button className="admin-nav-toggle" aria-expanded={menuOpen} aria-controls="admin-nav"
          aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <nav id="admin-nav" aria-label="Admin navigation">
          <div className="admin-nav-label">Workspace</div>
          {['enquiries', 'agents', 'notes', 'billing', 'invoices'].map(navItem)}
          <div className="admin-nav-label">Website & access</div>
          {['international', 'tourism', 'users'].map(navItem)}
          <div className="admin-sidebar-bottom">
            <span>{adminEmail.slice(0, 1).toUpperCase()}</span>
            <div>Administrator<small title={adminEmail}>{adminEmail}</small></div>
            <button className="admin-signout" title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut size={18} /></button>
          </div>
        </nav>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div>Workspace <ChevronRight size={14} /> <strong>{sections[activeTab][1]}</strong></div>
          <div className="admin-topbar-actions">
            <span className="admin-date"><CalendarDays size={15} /> {workspaceDate}</span>
            {activeTab === 'users' && <button className="admin-button admin-button-light"
              onClick={() => { setError(''); setAccountDraft({ displayName: '', email: '', password: '' }) }}>
              <UserPlus size={16} /> Create admin account
            </button>}
            <a className="admin-back-link" href="/">View website <ArrowUpRight size={15} /></a>
          </div>
        </header>
        {!notebookOpen && <div className="admin-page-heading">
          <div>
            <h1>{sections[activeTab][1]}</h1>
            <p>{sections[activeTab][2]}</p>
          </div>
          {activeTab === 'invoices' && <button className="admin-button admin-button-primary" onClick={() => { setError(''); setInvoiceDraft({}) }}>
            <Plus size={17} /> New document
          </button>}
        </div>}

        {['enquiries', 'invoices'].includes(activeTab) && <section className="admin-stats" aria-label="Business overview">
          <article><span><Users size={18} /> Total enquiries</span><strong>{enquiries.length}</strong><small>{pendingCount} need follow-up</small></article>
          <article><span><FileText size={18} /> Documents & invoices</span><strong>{invoices.length}</strong><small>{invoices.filter((invoice) => invoice.status !== 'paid').length} awaiting payment</small></article>
          <article><span><BarChart3 size={18} /> Payments received</span><strong>{formatCurrency(paidTotal)}</strong><small>From paid invoices</small></article>
        </section>}

        {(error || notice) && <div className={'admin-alert ' + (error ? 'admin-alert-error' : 'admin-alert-success')} role="status">
          {error || notice}<button aria-label="Dismiss message" onClick={() => { setError(''); setNotice('') }}><X size={16} /></button>
        </div>}

        {activeTab === 'users' && <section className="admin-table-card admin-pending-requests">
          <div className="admin-table-toolbar">
            <div><h2>Account requests</h2>
              <span>{filteredAccountRequests.filter((accountRequest) => accountRequest.status === 'pending').length} pending</span></div>
          </div>
          {loading ? <p className="admin-empty">Loading account requests…</p> : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Email</th><th>Requested</th><th>Status</th><th>Review</th></tr></thead>
                <tbody>
                  {filteredAccountRequests.filter((accountRequest) => accountRequest.status === 'pending').map((accountRequest) => (
                    <tr key={accountRequest.id}>
                      <td><strong>{accountRequest.displayName}</strong></td>
                      <td>{accountRequest.email}</td>
                      <td>{formatDate(accountRequest.createdAt)}</td>
                      <td><span className="admin-status status-new">Pending</span></td>
                      <td className="admin-actions">
                        <button className="admin-text-button" disabled={saving}
                          onClick={() => reviewAdminAccountRequest(accountRequest, 'approve')}>Approve</button>
                        <button className="admin-icon-button is-danger" disabled={saving}
                          onClick={() => reviewAdminAccountRequest(accountRequest, 'reject')}>Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filteredAccountRequests.some((accountRequest) => accountRequest.status === 'pending') &&
                <p className="admin-empty">{adminAccountRequests.some((accountRequest) => accountRequest.status === 'pending')
                  ? 'No pending requests match your search.' : 'No pending account requests.'}</p>}
            </div>
          )}
        </section>}

        {notebookOpen ? <NotesPoint key={activeTab + agentFilter} directory={activeTab === 'agents'} initialAgent={agentFilter}
          heading={sections[activeTab][1]} subtitle={sections[activeTab][2]} apiRequest={apiRequest}
          openLedger={(id) => navigate('notes', id)} />
          : activeTab === 'billing' ? <InvoiceManagement invoices={invoices} loading={loading}
          apiRequest={apiRequest} apiUrl={apiUrl} onRefresh={loadData} />
          : activeTab === 'international' ? <InternationalAdmin apiRequest={apiRequest} />
          : activeTab === 'tourism' ? <TourismAdmin apiRequest={apiRequest} /> : <div className="admin-table-card">
          <div className="admin-table-toolbar">
            <div><h2>{activeTab === 'enquiries' ? 'All enquiries' : activeTab === 'invoices' ? 'All documents' : 'Admin accounts'}</h2>
              <span>{activeTab === 'enquiries' ? filteredEnquiries.length : activeTab === 'invoices' ? filteredInvoices.length : filteredAdminUsers.length} records</span></div>
            <label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder={activeTab === 'enquiries' ? 'Search name, email or hotel address'
                : activeTab === 'invoices' ? 'Search invoice or customer' : 'Search accounts or requests'} /></label>
          </div>
          {loading ? <p className="admin-empty">Loading records…</p> : activeTab === 'enquiries' ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Traveller</th><th>Trip details</th><th>Received</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {filteredEnquiries.map((enquiry) => (
                    <tr key={enquiry._id}>
                      <td><strong>{enquiry.name}</strong><a href={'mailto:' + enquiry.email}>{enquiry.email}</a>{enquiry.phone && <small>{enquiry.phone}</small>}</td>
                      <td><strong>{enquiry.destination || 'Destination not specified'}</strong>
                        {isHotelEnquiry(enquiry) && <span className="admin-status status-hotel">Hotel enquiry</span>}
                        {enquiry.hotelAddress && <small>Hotel address · {enquiry.hotelAddress}</small>}
                        <small>{enquiry.tourists ? enquiry.tourists + ' travellers' : 'Traveller count not specified'}{enquiry.travellingFrom ? ' · From ' + enquiry.travellingFrom : ''}</small>
                        {enquiry.hotelStay && <small>Hotel stay · {enquiry.hotelStay.rooms} room(s)
                          {enquiry.hotelStay.hotel ? ' · ' + enquiry.hotelStay.hotel : ''}
                          {enquiry.hotelStay.checkIn ? ' · ' + enquiry.hotelStay.checkIn + ' to ' + enquiry.hotelStay.checkOut : ''}</small>}
                        {enquiry.priceSnapshot && <small>{enquiry.priceSnapshot.displayCurrency} {enquiry.priceSnapshot.displayAmount.toFixed(2)}
                          {' · Indicative · '}{enquiry.priceSnapshot.catalogueId}{enquiry.priceSnapshot.rateDate ? ' · ' + enquiry.priceSnapshot.rateDate : ''}</small>}
                        <details className="admin-message"><summary>Read message</summary><p>{enquiry.message}</p>
                          <label>Internal note<textarea defaultValue={enquiry.adminNote || ''} maxLength="1000" rows="2"
                            onBlur={(event) => {
                              if (event.target.value !== (enquiry.adminNote || '')) updateEnquiry(enquiry._id, { adminNote: event.target.value })
                            }} /></label>
                        </details>
                      </td>
                      <td>{formatDate(enquiry.createdAt)}</td>
                      <td><select className={'admin-status status-' + enquiry.status} aria-label={'Status for ' + enquiry.name}
                        value={enquiry.status} onChange={(event) => updateEnquiry(enquiry._id, { status: event.target.value })}>
                        {enquiryStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select></td>
                      <td><button className="admin-icon-button is-danger" aria-label={'Delete enquiry from ' + enquiry.name}
                        onClick={() => deleteEnquiry(enquiry)}><Trash2 size={17} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filteredEnquiries.length && <p className="admin-empty">{enquiries.length ? 'No enquiries match your search.' : 'No enquiries have arrived yet.'}</p>}
            </div>
          ) : activeTab === 'invoices' ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Invoice</th><th>Customer</th><th>Due date</th><th>Amount</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice._id}>
                      <td><strong>{invoice.invoiceNumber}</strong><small>{invoice.documentTitle || 'Invoice'} · {formatDate(invoice.createdAt)}</small></td>
                      <td><strong>{invoice.documentMode === 'freeform' ? 'Freeform document' : invoice.customerName || '—'}</strong>
                        {invoice.documentMode !== 'freeform' && invoice.email && <a href={'mailto:' + invoice.email}>{invoice.email}</a>}</td>
                      <td>{formatDate(invoice.dueDate)}</td>
                      <td><strong>{invoice.documentMode === 'freeform' ? '—' : formatCurrency(invoice.total)}</strong></td>
                      <td><span className={'admin-status status-' + invoice.status}>{invoice.status}</span></td>
                      <td className="admin-actions">
                        <button className="admin-text-button" onClick={() => setPreview(invoice)}>View / print</button>
                        <button className="admin-icon-button" aria-label={'Edit ' + invoice.invoiceNumber}
                          onClick={() => setInvoiceDraft({ ...invoice, dueDate: invoice.dueDate ? invoice.dueDate.slice(0, 10) : '' })}>Edit</button>
                        <button className="admin-icon-button is-danger" aria-label={'Delete ' + invoice.invoiceNumber}
                          onClick={() => deleteInvoice(invoice)}><Trash2 size={17} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filteredInvoices.length && <p className="admin-empty">{invoices.length ? 'No documents match your search.' : 'No documents yet. Create a blank page to get started.'}</p>}
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Name</th><th>Email</th><th>Created</th><th>Role</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {filteredAdminUsers.map((admin) => (
                    <tr key={admin.id}>
                      <td><strong>{admin.displayName}</strong></td>
                      <td>{admin.email}</td>
                      <td>{formatDate(admin.createdAt)}</td>
                      <td><span className="admin-status status-admin">Admin</span></td>
                      <td className="admin-actions">
                        <button className="admin-icon-button" aria-label={'Edit ' + admin.email}
                          onClick={() => { setError(''); setAccountDraft({ ...admin, password: '' }) }}>Edit</button>
                        <button className="admin-icon-button is-danger" aria-label={'Delete ' + admin.email}
                          disabled={admin.id === adminId} title={admin.id === adminId ? 'You cannot delete your own account.' : 'Delete admin account'}
                          onClick={() => deleteAdminAccount(admin)}><Trash2 size={17} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!filteredAdminUsers.length && <p className="admin-empty">{adminUsers.length ? 'No admin accounts match your search.' : 'No admin accounts found.'}</p>}
            </div>
          )}
        </div>}
        <footer className="admin-footer">Royal Yatri · Admin workspace</footer>
      </section>

      {invoiceDraft && <InvoiceBuilder initialDraft={invoiceDraft} apiRequest={apiRequest}
        onSaved={loadData} onClose={() => setInvoiceDraft(null)} />}

      {accountDraft && <div className="admin-modal-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) setAccountDraft(null)
      }}>
        <form className="admin-modal admin-account-form" onSubmit={saveAdminAccount}>
          <header><div><span className="admin-eyebrow">ADMIN ACCESS</span><h2>{accountDraft.id ? 'Manage admin account' : 'Create admin account'}</h2></div>
            <button type="button" className="admin-icon-button" aria-label="Close" onClick={() => setAccountDraft(null)}><X size={19} /></button></header>
          <p className="admin-muted">{accountDraft.id ? 'Update account details or set a new password.' : 'This account will have full admin access, including agent contacts, notes and payments.'}</p>
          <div className="admin-account-fields">
            <label>Full name<input required minLength="2" maxLength="80" autoComplete="name" value={accountDraft.displayName}
              onChange={(event) => setAccountDraft({ ...accountDraft, displayName: event.target.value })} /></label>
            <label>Email address<input required type="email" maxLength="254" autoComplete="email" value={accountDraft.email}
              onChange={(event) => setAccountDraft({ ...accountDraft, email: event.target.value })} /></label>
            <label>Password <span className="admin-field-hint">{accountDraft.id ? '(leave blank to keep current password)' : '(at least 12 characters)'}</span>
              <input required={!accountDraft.id} type="password" minLength="12" maxLength="72" autoComplete="new-password" value={accountDraft.password}
                onChange={(event) => setAccountDraft({ ...accountDraft, password: event.target.value })} />
            </label>
          </div>
          <footer><button type="button" className="admin-button admin-button-light" onClick={() => setAccountDraft(null)}>Cancel</button>
            <button className="admin-button admin-button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : accountDraft.id ? 'Save changes' : 'Create account'}</button>
          </footer>
        </form>
      </div>}

      {preview && <InvoiceBuilder initialDraft={preview} apiRequest={apiRequest}
        onSaved={loadData} onClose={() => setPreview(null)} readOnly />}
    </main>
  )
}
