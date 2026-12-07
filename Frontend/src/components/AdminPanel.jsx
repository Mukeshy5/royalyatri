import { useCallback, useEffect, useMemo, useState } from 'react'
import { BarChart3, FileText, Globe, LogOut, Plus, Search, Trash2, UserPlus, Users, X } from 'lucide-react'
import {
  adminLogin,
  adminLogout,
  adminRequest,
  adminSession,
  createAdminAccount,
  deleteAdminAccount as removeAdminAccount,
  requestAdminAccount,
  updateAdminAccount,
} from '../services/api.js'
import InvoiceBuilder from './InvoiceBuilder.jsx'
import InternationalAdmin from './InternationalAdmin.jsx'
import '../css/admin.css'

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
  const [enquiries, setEnquiries] = useState([])
  const [invoices, setInvoices] = useState([])
  const [adminUsers, setAdminUsers] = useState([])
  const [adminAccountRequests, setAdminAccountRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [login, setLogin] = useState({ email: '', password: '' })
  const [accountRequestDraft, setAccountRequestDraft] = useState({ displayName: '', email: '', password: '' })
  const [loginMode, setLoginMode] = useState('login')
  const [requestSubmitted, setRequestSubmitted] = useState(false)
  const [accountDraft, setAccountDraft] = useState(null)
  const [invoiceDraft, setInvoiceDraft] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const invalidateAdminSession = useCallback((message) => {
    setIsAuthenticated(false)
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

  async function submitAccountRequest(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const result = await requestAdminAccount(apiUrl, accountRequestDraft)
      setRequestSubmitted(true)
      setNotice(result.message)
      setAccountRequestDraft({ displayName: '', email: '', password: '' })
    } catch (requestError) {
      setError(requestError.status === undefined || requestError.status >= 500
        ? backendRequiredMessage
        : requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function signOut() {
    try {
      await adminLogout(apiUrl)
      setIsAuthenticated(false)
      setAdminId('')
      setAdminEmail('')
      setEnquiries([])
      setInvoices([])
      setAdminUsers([])
      setAdminAccountRequests([])
      setError('')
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
        <form className="admin-login-card" onSubmit={loginMode === 'login' ? submitLogin : submitAccountRequest}>
          <a className="admin-brand" href="/">ROYAL YATRI <span>ADMIN</span></a>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>{loginMode === 'login' ? 'Welcome back' : 'Request an account'}</h1>
          <p className="admin-muted">{loginMode === 'login'
            ? 'Sign in to manage enquiries and billing.'
            : 'An existing administrator must approve your request before you can sign in.'}</p>
          {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
          {notice && <p className="admin-alert admin-alert-success" role="status">{notice}</p>}
          {loginMode === 'login' ? <>
            <label>Email address
              <input autoComplete="username" type="email" required value={login.email}
                onChange={(event) => setLogin({ ...login, email: event.target.value })} />
            </label>
            <label>Password
              <input autoComplete="current-password" type="password" required value={login.password}
                onChange={(event) => setLogin({ ...login, password: event.target.value })} />
            </label>
            <button className="admin-button admin-button-primary" type="submit" disabled={saving}>
              {saving ? 'Signing in…' : 'Sign in'}
            </button>
          </> : requestSubmitted ? null : <>
            <label>Full name
              <input autoComplete="name" type="text" required minLength="2" maxLength="80"
                value={accountRequestDraft.displayName}
                onChange={(event) => setAccountRequestDraft({ ...accountRequestDraft, displayName: event.target.value })} />
            </label>
            <label>Email address
              <input autoComplete="email" type="email" required maxLength="254"
                value={accountRequestDraft.email}
                onChange={(event) => setAccountRequestDraft({ ...accountRequestDraft, email: event.target.value })} />
            </label>
            <label>Password <span className="admin-field-hint">(at least 12 characters)</span>
              <input autoComplete="new-password" type="password" required minLength="12" maxLength="72"
                value={accountRequestDraft.password}
                onChange={(event) => setAccountRequestDraft({ ...accountRequestDraft, password: event.target.value })} />
            </label>
            <button className="admin-button admin-button-primary" type="submit" disabled={saving}>
              {saving ? 'Submitting…' : 'Request account'}
            </button>
          </>}
          <button type="button" className="admin-login-switch" onClick={() => {
            setLoginMode(loginMode === 'login' ? 'request' : 'login')
            setRequestSubmitted(false)
            setError('')
            setNotice('')
          }}>
            {loginMode === 'login' ? 'Create account' : 'Back to sign in'}
          </button>
          <a className="admin-back-link" href="/">← Back to website</a>
        </form>
      </main>
    )
  }

  const paidTotal = invoices.filter((invoice) => invoice.status === 'paid')
    .reduce((sum, invoice) => sum + invoice.total, 0)
  const pendingCount = enquiries.filter((enquiry) => ['new', 'contacted'].includes(enquiry.status)).length

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/">ROYAL YATRI <span>ADMIN</span></a>
        <div className="admin-nav-label">WORKSPACE</div>
        <button className={activeTab === 'enquiries' ? 'admin-nav-item is-active' : 'admin-nav-item'}
          onClick={() => { setActiveTab('enquiries'); setQuery('') }}>
          <Users size={18} /> Enquiries <span>{enquiries.length}</span>
        </button>
        <button className={activeTab === 'invoices' ? 'admin-nav-item is-active' : 'admin-nav-item'}
          onClick={() => { setActiveTab('invoices'); setQuery('') }}>
          <FileText size={18} /> Documents <span>{invoices.length}</span>
        </button>
        <button className={activeTab === 'users' ? 'admin-nav-item is-active' : 'admin-nav-item'}
          onClick={() => { setActiveTab('users'); setQuery('') }}>
          <UserPlus size={18} /> Users <span>{adminUsers.length}{adminAccountRequests.filter((request) => request.status === 'pending').length
            ? ' · ' + adminAccountRequests.filter((request) => request.status === 'pending').length : ''}</span>
        </button>
        <button className={activeTab === 'international' ? 'admin-nav-item is-active' : 'admin-nav-item'}
          onClick={() => setActiveTab('international')}><Globe size={18} /> International</button>
        <div className="admin-sidebar-bottom">
          <span className="admin-online-dot" /> Connected
          <button className="admin-signout" onClick={signOut}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div><span className="admin-eyebrow">ROYAL YATRI / MANAGEMENT</span><p>{adminEmail}</p></div>
          <div className="admin-topbar-actions">
            {activeTab === 'users' && <button className="admin-button admin-button-light"
              onClick={() => { setError(''); setAccountDraft({ displayName: '', email: '', password: '' }) }}>
              <UserPlus size={16} /> Create admin account
            </button>}
            <a className="admin-back-link" href="/">View website ↗</a>
          </div>
        </header>
        <div className="admin-page-heading">
          <div>
            <h1>{activeTab === 'enquiries' ? 'Enquiries' : activeTab === 'invoices' ? 'Documents & invoices'
              : activeTab === 'international' ? 'International' : 'Users'}</h1>
            <p>{activeTab === 'enquiries' ? 'Review new trip requests and keep each conversation moving.'
              : activeTab === 'invoices' ? 'Design blank A4 documents or review existing invoices.'
                : activeTab === 'international' ? 'Manage website languages, currency display, and localized search metadata.'
                  : 'Manage administrator access and review account requests.'}</p>
          </div>
          {activeTab === 'invoices' && <button className="admin-button admin-button-primary" onClick={() => { setError(''); setInvoiceDraft({}) }}>
            <Plus size={17} /> New document
          </button>}
        </div>

        <section className="admin-stats" aria-label="Business overview">
          <article><span><Users size={18} /> Total enquiries</span><strong>{enquiries.length}</strong><small>{pendingCount} need follow-up</small></article>
          <article><span><FileText size={18} /> Documents & invoices</span><strong>{invoices.length}</strong><small>{invoices.filter((invoice) => invoice.status !== 'paid').length} awaiting payment</small></article>
          <article><span><BarChart3 size={18} /> Payments received</span><strong>{formatCurrency(paidTotal)}</strong><small>From paid invoices</small></article>
        </section>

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

        {activeTab === 'international' ? <InternationalAdmin apiRequest={apiRequest} /> : <div className="admin-table-card">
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
          <p className="admin-muted">{accountDraft.id ? 'Update account details or set a new password.' : 'This account will be able to manage all enquiries and invoices.'}</p>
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
