import { useCallback, useEffect, useMemo, useState } from 'react'
import { BarChart3, FileText, LogOut, Plus, Search, Trash2, UserPlus, Users, X } from 'lucide-react'
import { adminLogin, adminRequest, createAdminAccount } from '../services/api.js'
import '../css/admin.css'

const emptyInvoice = () => ({
  customerName: '',
  email: '',
  phone: '',
  dueDate: '',
  status: 'draft',
  taxRate: 0,
  notes: '',
  items: [{ description: '', quantity: 1, unitPrice: 0 }],
})

const enquiryStatuses = ['new', 'contacted', 'quoted', 'converted', 'closed']
const invoiceStatuses = ['draft', 'sent', 'paid', 'overdue']
const expiredSessionMessage = 'Your admin session has expired. Please sign in again.'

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

export default function AdminPanel({ apiUrl = '/api' }) {
  const [token, setToken] = useState(() => localStorage.getItem('royalyatri-admin-token') || '')
  const [adminEmail, setAdminEmail] = useState(() => localStorage.getItem('royalyatri-admin-email') || '')
  const [activeTab, setActiveTab] = useState('enquiries')
  const [enquiries, setEnquiries] = useState([])
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('royalyatri-admin-token')))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [login, setLogin] = useState({ email: '', password: '' })
  const [accountDraft, setAccountDraft] = useState(null)
  const [invoiceDraft, setInvoiceDraft] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)

  const apiRequest = useCallback(async (path, options = {}) => {
    try {
      return await adminRequest(apiUrl, path, token, options)
    } catch (requestError) {
      if (requestError.status === 401 && token) {
        localStorage.removeItem('royalyatri-admin-token')
        localStorage.removeItem('royalyatri-admin-email')
      }
      throw requestError
    }
  }, [apiUrl, token])

  const fetchData = useCallback(async () => {
    const [enquiryResult, invoiceResult] = await Promise.all([
      apiRequest('/admin/enquiries'),
      apiRequest('/admin/invoices'),
    ])
    return { enquiries: enquiryResult.data, invoices: invoiceResult.data }
  }, [apiRequest])

  const loadData = useCallback(async () => {
    if (!token) return
    try {
      const data = await fetchData()
      setEnquiries(data.enquiries)
      setInvoices(data.invoices)
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [fetchData, token])

  useEffect(() => {
    if (!token) return undefined
    let active = true
    fetchData()
      .then(({ enquiries: loadedEnquiries, invoices: loadedInvoices }) => {
        if (!active) return
        setEnquiries(loadedEnquiries)
        setInvoices(loadedInvoices)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [fetchData, token])

  const filteredEnquiries = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return enquiries
    return enquiries.filter((enquiry) => [
      enquiry.name, enquiry.email, enquiry.phone, enquiry.destination, enquiry.message,
    ].some((value) => value?.toLowerCase().includes(needle)))
  }, [enquiries, query])

  const filteredInvoices = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return invoices
    return invoices.filter((invoice) => [
      invoice.invoiceNumber, invoice.customerName, invoice.email, invoice.phone,
    ].some((value) => value?.toLowerCase().includes(needle)))
  }, [invoices, query])

  async function submitLogin(event) {
    event.preventDefault()
    const replacingExpiredSession = Boolean(token && error === expiredSessionMessage)
    let signedIn = false
    setSaving(true)
    setLoading(true)
    if (!replacingExpiredSession) setError('')
    try {
      const result = await adminLogin(apiUrl, login)
      localStorage.setItem('royalyatri-admin-token', result.data.token)
      localStorage.setItem('royalyatri-admin-email', result.data.email)
      setToken(result.data.token)
      setAdminEmail(result.data.email)
      setError('')
      signedIn = true
      setLogin((current) => ({ ...current, password: '' }))
    } catch (requestError) {
      if (replacingExpiredSession) {
        setToken('')
        setAdminEmail('')
      }
      setError(requestError.message)
    } finally {
      setSaving(false)
      if (!signedIn) setLoading(false)
    }
  }

  function signOut() {
    localStorage.removeItem('royalyatri-admin-token')
    localStorage.removeItem('royalyatri-admin-email')
    setToken('')
    setAdminEmail('')
    setEnquiries([])
    setInvoices([])
    setLoading(false)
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

  async function saveInvoice(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const editing = Boolean(invoiceDraft._id)
    try {
      await apiRequest(editing ? '/admin/invoices/' + invoiceDraft._id : '/admin/invoices', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(invoiceDraft),
      })
      setInvoiceDraft(null)
      setNotice(editing ? 'Invoice updated.' : 'Invoice created.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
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
      const result = await createAdminAccount(apiUrl, token, accountDraft)
      setAccountDraft(null)
      setNotice('Admin account created for ' + result.data.email + '.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  if (!token || error === expiredSessionMessage) {
    return (
      <main className="admin-login-page">
        <form className="admin-login-card" onSubmit={submitLogin}>
          <a className="admin-brand" href="/">ROYAL YATRI <span>ADMIN</span></a>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>Welcome back</h1>
          <p className="admin-muted">Sign in to manage enquiries and billing.</p>
          {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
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
          <FileText size={18} /> Invoices <span>{invoices.length}</span>
        </button>
        <div className="admin-sidebar-bottom">
          <span className="admin-online-dot" /> Connected
          <button className="admin-signout" onClick={signOut}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div><span className="admin-eyebrow">ROYAL YATRI / MANAGEMENT</span><p>{adminEmail}</p></div>
          <div className="admin-topbar-actions">
            <button className="admin-button admin-button-light" onClick={() => { setError(''); setAccountDraft({ displayName: '', email: '', password: '' }) }}>
              <UserPlus size={16} /> Create admin account
            </button>
            <a className="admin-back-link" href="/">View website ↗</a>
          </div>
        </header>
        <div className="admin-page-heading">
          <div>
            <h1>{activeTab === 'enquiries' ? 'Enquiries' : 'Billing & invoices'}</h1>
            <p>{activeTab === 'enquiries' ? 'Review new trip requests and keep each conversation moving.' : 'Create, update and print customer invoices.'}</p>
          </div>
          {activeTab === 'invoices' && <button className="admin-button admin-button-primary" onClick={() => { setError(''); setInvoiceDraft(emptyInvoice()) }}>
            <Plus size={17} /> New invoice
          </button>}
        </div>

        <section className="admin-stats" aria-label="Business overview">
          <article><span><Users size={18} /> Total enquiries</span><strong>{enquiries.length}</strong><small>{pendingCount} need follow-up</small></article>
          <article><span><FileText size={18} /> Total invoices</span><strong>{invoices.length}</strong><small>{invoices.filter((invoice) => invoice.status !== 'paid').length} awaiting payment</small></article>
          <article><span><BarChart3 size={18} /> Payments received</span><strong>{formatCurrency(paidTotal)}</strong><small>From paid invoices</small></article>
        </section>

        {(error || notice) && <div className={'admin-alert ' + (error ? 'admin-alert-error' : 'admin-alert-success')} role="status">
          {error || notice}<button aria-label="Dismiss message" onClick={() => { setError(''); setNotice('') }}><X size={16} /></button>
        </div>}

        <div className="admin-table-card">
          <div className="admin-table-toolbar">
            <div><h2>{activeTab === 'enquiries' ? 'All enquiries' : 'All invoices'}</h2><span>{activeTab === 'enquiries' ? filteredEnquiries.length : filteredInvoices.length} records</span></div>
            <label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder={activeTab === 'enquiries' ? 'Search name, email or destination' : 'Search invoice or customer'} /></label>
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
                        <small>{enquiry.tourists ? enquiry.tourists + ' travellers' : 'Traveller count not specified'}{enquiry.travellingFrom ? ' · From ' + enquiry.travellingFrom : ''}</small>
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
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Invoice</th><th>Customer</th><th>Due date</th><th>Amount</th><th>Status</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice._id}>
                      <td><strong>{invoice.invoiceNumber}</strong><small>Created {formatDate(invoice.createdAt)}</small></td>
                      <td><strong>{invoice.customerName}</strong>{invoice.email && <a href={'mailto:' + invoice.email}>{invoice.email}</a>}</td>
                      <td>{formatDate(invoice.dueDate)}</td>
                      <td><strong>{formatCurrency(invoice.total)}</strong></td>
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
              {!filteredInvoices.length && <p className="admin-empty">{invoices.length ? 'No invoices match your search.' : 'No invoices yet. Create your first invoice to get started.'}</p>}
            </div>
          )}
        </div>
        <footer className="admin-footer">Royal Yatri · Admin workspace</footer>
      </section>

      {invoiceDraft && <div className="admin-modal-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) setInvoiceDraft(null)
      }}>
        <form className="admin-modal admin-invoice-form" onSubmit={saveInvoice}>
          <header><div><span className="admin-eyebrow">{invoiceDraft._id ? 'UPDATE BILLING' : 'NEW BILLING'}</span><h2>{invoiceDraft._id ? 'Edit invoice' : 'Create invoice'}</h2></div>
            <button type="button" className="admin-icon-button" aria-label="Close" onClick={() => setInvoiceDraft(null)}><X size={19} /></button></header>
          <div className="admin-form-grid">
            <label>Customer name<input required minLength="2" maxLength="100" value={invoiceDraft.customerName}
              onChange={(event) => setInvoiceDraft({ ...invoiceDraft, customerName: event.target.value })} /></label>
            <label>Email<input type="email" maxLength="254" value={invoiceDraft.email || ''}
              onChange={(event) => setInvoiceDraft({ ...invoiceDraft, email: event.target.value })} /></label>
            <label>Phone<input type="tel" maxLength="24" value={invoiceDraft.phone || ''}
              onChange={(event) => setInvoiceDraft({ ...invoiceDraft, phone: event.target.value })} /></label>
            <label>Due date<input type="date" value={invoiceDraft.dueDate || ''}
              onChange={(event) => setInvoiceDraft({ ...invoiceDraft, dueDate: event.target.value })} /></label>
            <label>Invoice status<select value={invoiceDraft.status} onChange={(event) => setInvoiceDraft({ ...invoiceDraft, status: event.target.value })}>
              {invoiceStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select></label>
            <label>Tax rate (%)<input type="number" min="0" max="100" step="0.01" value={invoiceDraft.taxRate}
              onChange={(event) => setInvoiceDraft({ ...invoiceDraft, taxRate: event.target.value })} /></label>
          </div>
          <div className="admin-line-items-heading"><h3>Invoice items</h3><button type="button" className="admin-text-button" onClick={() => setInvoiceDraft({
            ...invoiceDraft, items: [...invoiceDraft.items, { description: '', quantity: 1, unitPrice: 0 }],
          })}><Plus size={15} /> Add item</button></div>
          <div className="admin-line-items">
            {invoiceDraft.items.map((item, index) => <div className="admin-line-item" key={index}>
              <label>Description<input required minLength="2" maxLength="160" value={item.description}
                onChange={(event) => setInvoiceDraft({ ...invoiceDraft, items: invoiceDraft.items.map((line, lineIndex) => lineIndex === index ? { ...line, description: event.target.value } : line) })} /></label>
              <label>Qty<input required type="number" min="1" max="1000" step="1" value={item.quantity}
                onChange={(event) => setInvoiceDraft({ ...invoiceDraft, items: invoiceDraft.items.map((line, lineIndex) => lineIndex === index ? { ...line, quantity: event.target.value } : line) })} /></label>
              <label>Price (₹)<input required type="number" min="0" max="99999999" step="0.01" value={item.unitPrice}
                onChange={(event) => setInvoiceDraft({ ...invoiceDraft, items: invoiceDraft.items.map((line, lineIndex) => lineIndex === index ? { ...line, unitPrice: event.target.value } : line) })} /></label>
              {invoiceDraft.items.length > 1 && <button type="button" className="admin-icon-button is-danger" aria-label="Remove item"
                onClick={() => setInvoiceDraft({ ...invoiceDraft, items: invoiceDraft.items.filter((_, lineIndex) => lineIndex !== index) })}><Trash2 size={16} /></button>}
            </div>)}
          </div>
          <label className="admin-notes-field">Notes<textarea rows="3" maxLength="1000" value={invoiceDraft.notes || ''}
            onChange={(event) => setInvoiceDraft({ ...invoiceDraft, notes: event.target.value })} placeholder="Payment instructions or other details" /></label>
          <footer><button type="button" className="admin-button admin-button-light" onClick={() => setInvoiceDraft(null)}>Cancel</button>
            <button className="admin-button admin-button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : invoiceDraft._id ? 'Save changes' : 'Create invoice'}</button>
          </footer>
        </form>
      </div>}

      {accountDraft && <div className="admin-modal-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) setAccountDraft(null)
      }}>
        <form className="admin-modal admin-account-form" onSubmit={saveAdminAccount}>
          <header><div><span className="admin-eyebrow">ADMIN ACCESS</span><h2>Create admin account</h2></div>
            <button type="button" className="admin-icon-button" aria-label="Close" onClick={() => setAccountDraft(null)}><X size={19} /></button></header>
          <p className="admin-muted">This account will be able to manage all enquiries and invoices.</p>
          <div className="admin-account-fields">
            <label>Full name<input required minLength="2" maxLength="80" autoComplete="name" value={accountDraft.displayName}
              onChange={(event) => setAccountDraft({ ...accountDraft, displayName: event.target.value })} /></label>
            <label>Email address<input required type="email" maxLength="254" autoComplete="email" value={accountDraft.email}
              onChange={(event) => setAccountDraft({ ...accountDraft, email: event.target.value })} /></label>
            <label>Password <span className="admin-field-hint">(at least 12 characters)</span>
              <input required type="password" minLength="12" maxLength="72" autoComplete="new-password" value={accountDraft.password}
                onChange={(event) => setAccountDraft({ ...accountDraft, password: event.target.value })} />
            </label>
          </div>
          <footer><button type="button" className="admin-button admin-button-light" onClick={() => setAccountDraft(null)}>Cancel</button>
            <button className="admin-button admin-button-primary" type="submit" disabled={saving}>{saving ? 'Creating…' : 'Create account'}</button>
          </footer>
        </form>
      </div>}

      {preview && <div className="admin-modal-backdrop admin-preview-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget) setPreview(null)
      }}>
        <section className="admin-modal admin-preview-modal">
          <header className="admin-preview-actions"><h2>Invoice preview</h2><div>
            <button className="admin-button admin-button-primary" onClick={() => window.print()}>Print invoice</button>
            <button className="admin-icon-button" aria-label="Close preview" onClick={() => setPreview(null)}><X size={19} /></button>
          </div></header>
          <InvoicePreview invoice={preview} />
        </section>
      </div>}
    </main>
  )
}

function InvoicePreview({ invoice }) {
  return (
    <article className="admin-invoice-paper">
      <header className="admin-invoice-heading">
        <div><strong>ROYAL YATRI</strong><span>TRAVEL & EXPERIENCES</span></div>
        <div><small>INVOICE</small><h2>{invoice.invoiceNumber}</h2><span>Issued {formatDate(invoice.createdAt)}</span></div>
      </header>
      <div className="admin-invoice-meta">
        <div><small>BILL TO</small><strong>{invoice.customerName}</strong>{invoice.email && <span>{invoice.email}</span>}{invoice.phone && <span>{invoice.phone}</span>}</div>
        <div><small>PAYMENT</small><strong>{invoice.status.toUpperCase()}</strong><span>Due {formatDate(invoice.dueDate)}</span></div>
      </div>
      <table className="admin-invoice-items"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead>
        <tbody>{invoice.items.map((item, index) => <tr key={index}><td>{item.description}</td><td>{item.quantity}</td>
          <td>{formatCurrency(item.unitPrice)}</td><td>{formatCurrency(item.quantity * item.unitPrice)}</td></tr>)}</tbody>
      </table>
      <div className="admin-invoice-totals"><p>Subtotal <strong>{formatCurrency(invoice.subtotal)}</strong></p>
        <p>Tax ({invoice.taxRate}%) <strong>{formatCurrency(invoice.taxAmount)}</strong></p>
        <p className="admin-invoice-total">Total due <strong>{formatCurrency(invoice.total)}</strong></p>
      </div>
      {invoice.notes && <div className="admin-invoice-notes"><small>NOTES</small><p>{invoice.notes}</p></div>}
      <footer>Thank you for choosing Royal Yatri.</footer>
    </article>
  )
}
