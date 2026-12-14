import { useEffect, useMemo, useRef, useState } from 'react'
import { CircleCheck, Clock3, Download, Eye, FilePlus2, IndianRupee, Pencil, Printer, Receipt, Search, Trash2, X } from 'lucide-react'
import '../css/invoice-management.css'

const paymentStatuses = ['pending', 'partially_paid', 'paid']
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const today = () => {
  const date = new Date()
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
const dateOnly = (value) => value ? String(value).slice(0, 10) : ''
const currency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(Number(value) || 0)
const formatDate = (value) => {
  const date = dateOnly(value)
  return date ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z')) : '—'
}

function newDraft(invoice = {}) {
  return {
    ...invoice,
    invoiceDate: dateOnly(invoice.invoiceDate) || today(),
    customerName: invoice.customerName || '',
    agentName: invoice.agentName || '',
    totalPersons: invoice.totalPersons || '',
    taxRate: invoice.taxRate ?? 0,
    branchAddress: invoice.branchAddress || '',
    gstNumber: invoice.gstNumber || '',
    recipient: invoice.recipient || '',
    customerAddress: invoice.customerAddress || '',
    items: invoice.items?.length
      ? invoice.items.map(({ description, quantity, unitPrice }) => ({ description, quantity, unitPrice }))
      : [{ description: '', quantity: 1, unitPrice: '' }],
    amountReceived: invoice.amountReceived ?? 0,
    paymentDate: dateOnly(invoice.paymentDate),
    paymentMethod: invoice.paymentMethod || '',
    transactionReference: invoice.transactionReference || '',
  }
}

async function fetchInvoicePdf(apiUrl, invoiceId) {
  const response = await fetch(apiUrl + '/admin/invoices/' + encodeURIComponent(invoiceId) + '/pdf', {
    credentials: 'include',
  })
  if (!response.ok) {
    let message = 'The invoice PDF could not be generated.'
    try {
      const result = await response.json()
      message = result.message || message
    } catch {
      // Keep the actionable default message when the server does not return JSON.
    }
    throw new Error(message)
  }
  return response.blob()
}

export default function InvoiceManagement({ invoices, loading, apiRequest, apiUrl, onRefresh }) {
  const [query, setQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [monthFilter, setMonthFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pdfPreview, setPdfPreview] = useState(null)
  const [printOnLoad, setPrintOnLoad] = useState(false)
  const iframeRef = useRef(null)

  const bills = useMemo(() => invoices.filter((invoice) => invoice.billingVersion === 1), [invoices])
  const years = useMemo(() => [...new Set(bills.map((invoice) => dateOnly(invoice.invoiceDate).slice(0, 4)).filter(Boolean))]
    .sort((left, right) => right.localeCompare(left)), [bills])
  const filteredInvoices = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return bills.filter((invoice) => {
      const invoiceDate = dateOnly(invoice.invoiceDate)
      const matchesSearch = !needle || [
        invoice.invoiceNumber, invoice.customerName, invoice.agentName,
      ].some((value) => value?.toLowerCase().includes(needle))
      return matchesSearch &&
        (!dateFilter || invoiceDate === dateFilter) &&
        (!monthFilter || invoiceDate.slice(5, 7) === monthFilter) &&
        (!yearFilter || invoiceDate.slice(0, 4) === yearFilter) &&
        (!statusFilter || invoice.status === statusFilter)
    })
  }, [bills, dateFilter, monthFilter, query, statusFilter, yearFilter])

  const subtotalPaise = (draft?.items || []).reduce((sum, item) =>
    sum + Math.round((Number(item.unitPrice) || 0) * 100) * (Number(item.quantity) || 0), 0)
  const taxPaise = Math.round(subtotalPaise * Math.round((Number(draft?.taxRate) || 0) * 100) / 10000)
  const grandTotal = (subtotalPaise + taxPaise) / 100
  const amountReceived = Number(draft?.amountReceived) || 0
  const remainingBalance = Math.max(0, grandTotal - amountReceived)

  useEffect(() => () => {
    if (pdfPreview?.url) URL.revokeObjectURL(pdfPreview.url)
  }, [pdfPreview])

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function updateItem(index, field, value) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => itemIndex === index
        ? { ...item, [field]: value }
        : item),
    }))
  }

  async function saveInvoice(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const editing = Boolean(draft._id)
      const payload = {
        ...draft,
        documentMode: 'invoice',
        documentType: 'invoice',
        amountReceived: Number(draft.amountReceived) || 0,
        items: draft.items.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      }
      const result = await apiRequest(editing ? '/admin/invoices/' + encodeURIComponent(draft._id) : '/admin/invoices', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      await onRefresh()
      setDraft(null)
      setNotice('Invoice ' + result.data.invoiceNumber + (editing ? ' updated.' : ' created.'))
    } catch (requestError) {
      const fieldErrors = requestError.fields ? Object.values(requestError.fields).join(' ') : ''
      setError(fieldErrors || requestError.message || 'The invoice could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function deleteInvoice(invoice) {
    if (!window.confirm('Delete invoice ' + invoice.invoiceNumber + '? This cannot be undone.')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await apiRequest('/admin/invoices/' + encodeURIComponent(invoice._id), { method: 'DELETE' })
      await onRefresh()
      setNotice('Invoice ' + invoice.invoiceNumber + ' deleted.')
    } catch (requestError) {
      setError(requestError.message || 'The invoice could not be deleted.')
    } finally {
      setBusy(false)
    }
  }

  async function downloadPdf(invoice) {
    setBusy(true)
    setError('')
    try {
      const blob = await fetchInvoicePdf(apiUrl, invoice._id)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = invoice.invoiceNumber + '.pdf'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  async function openPdf(invoice, print = false) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const blob = await fetchInvoicePdf(apiUrl, invoice._id)
      setPrintOnLoad(print)
      setPdfPreview({ invoice, url: URL.createObjectURL(blob) })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  function handlePdfLoad() {
    if (!printOnLoad) return
    setPrintOnLoad(false)
    window.setTimeout(() => iframeRef.current?.contentWindow?.print(), 300)
  }

  const totalAmount = bills.reduce((sum, invoice) => sum + (Number(invoice.total) || 0), 0)

  return (
    <section className="invoice-management" aria-label="Invoice management">
      <div className="invoice-dashboard-stats">
        <article><span><Receipt size={17} /> Total invoices</span><strong>{bills.length}</strong><small>Issued invoices</small></article>
        <article><span><IndianRupee size={17} /> Total invoice amount</span><strong>{currency(totalAmount)}</strong><small>Across all issued invoices</small></article>
        <article><span><CircleCheck size={17} /> Paid invoices</span><strong>{bills.filter((invoice) => invoice.status === 'paid').length}</strong><small>{currency(bills.filter((invoice) => invoice.status === 'paid').reduce((sum, invoice) => sum + invoice.total, 0))} paid</small></article>
        <article><span><Clock3 size={17} /> Pending invoices</span><strong>{bills.filter((invoice) => invoice.status === 'pending').length}</strong><small>{currency(bills.filter((invoice) => invoice.status === 'pending').reduce((sum, invoice) => sum + invoice.balance, 0))} outstanding</small></article>
      </div>

      {(error || notice) && <div className={'invoice-management-alert ' + (error ? 'is-error' : 'is-success')} role="status">
        {error || notice}
        <button type="button" aria-label="Dismiss message" onClick={() => { setError(''); setNotice('') }}><X size={15} /></button>
      </div>}

      <section className="invoice-list-card">
        <header className="invoice-list-heading">
          <div><h2>Invoice register</h2><p>Search, review and manage client billing records.</p></div>
          <button type="button" className="admin-button admin-button-primary" onClick={() => { setError(''); setNotice(''); setDraft(newDraft()) }}>
            <FilePlus2 size={16} /> Create new invoice
          </button>
        </header>
        <div className="invoice-filter-bar">
          <label className="invoice-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search invoice, client or agent" aria-label="Search invoices" /></label>
          <label>Invoice date<input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></label>
          <label>Month<select value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)}>
            <option value="">All months</option>{months.map((month, index) => <option key={month} value={String(index + 1).padStart(2, '0')}>{month}</option>)}
          </select></label>
          <label>Year<select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)}>
            <option value="">All years</option>{years.map((year) => <option key={year}>{year}</option>)}
          </select></label>
          <label>Payment status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>{paymentStatuses.map((status) =>
              <option key={status} value={status}>{status.replace('_', ' ')}</option>)}
          </select></label>
        </div>
        <div className="invoice-table-wrap">
          <table className="invoice-table">
            <thead><tr><th>Invoice</th><th>Client / Agent</th><th>Invoice date</th><th>Amount</th><th>Received / Balance</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{filteredInvoices.map((invoice) => (
              <tr key={invoice._id}>
                <td><strong>{invoice.invoiceNumber}</strong><small>{invoice.totalPersons} person{invoice.totalPersons === 1 ? '' : 's'}</small></td>
                <td><strong>{invoice.customerName}</strong><small>{invoice.agentName || 'No agent assigned'}</small></td>
                <td>{formatDate(invoice.invoiceDate)}</td>
                <td><strong>{currency(invoice.total)}</strong></td>
                <td><strong>{currency(invoice.amountReceived)}</strong><small>Due {currency(invoice.balance)}</small></td>
                <td><span className={'invoice-payment-status status-' + invoice.status}>{invoice.status.replace('_', ' ')}</span></td>
                <td className="invoice-row-actions">
                  <button type="button" className="admin-icon-button" aria-label={'View ' + invoice.invoiceNumber} title="View invoice" disabled={busy} onClick={() => openPdf(invoice)}>
                    <Eye size={15} />
                  </button>
                  <button type="button" className="admin-icon-button" aria-label={'Edit ' + invoice.invoiceNumber} title="Edit invoice" disabled={busy} onClick={() => { setError(''); setDraft(newDraft(invoice)) }}>
                    <Pencil size={15} />
                  </button>
                  <button type="button" className="admin-icon-button" aria-label={'Download ' + invoice.invoiceNumber + ' PDF'} title="Download PDF" disabled={busy} onClick={() => downloadPdf(invoice)}>
                    <Download size={15} />
                  </button>
                  <button type="button" className="admin-icon-button" aria-label={'Print ' + invoice.invoiceNumber} title="Print invoice" disabled={busy} onClick={() => openPdf(invoice, true)}>
                    <Printer size={15} />
                  </button>
                  <button type="button" className="admin-icon-button is-danger" aria-label={'Delete ' + invoice.invoiceNumber} title="Delete invoice" disabled={busy} onClick={() => deleteInvoice(invoice)}>
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}</tbody>
          </table>
          {loading ? <p className="invoice-table-empty">Loading invoices...</p>
            : !filteredInvoices.length && <p className="invoice-table-empty">
              {bills.length ? 'No invoices match the selected search or filters.' : 'No invoices yet. Create an invoice to get started.'}
            </p>}
        </div>
      </section>

      {draft && <div className="invoice-form-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) setDraft(null)
      }}>
        <form className="invoice-form-dialog" aria-label="Invoice details" onSubmit={saveInvoice}>
          <header className="invoice-form-header">
            <div><span className="invoice-form-eyebrow">ROYAL YATRI / BILLING</span><h2>{draft._id ? 'Edit invoice' : 'Create invoice'}</h2></div>
            <button type="button" className="admin-icon-button" aria-label="Close invoice form" disabled={busy} onClick={() => setDraft(null)}><X size={18} /></button>
          </header>
          <div className="invoice-form-content">
            <section className="invoice-form-section">
              <h3>Invoice information</h3>
              <div className="invoice-form-grid">
                <label>Invoice number<input value={draft.invoiceNumber || 'Generated by server when saved'} readOnly /></label>
                <label>Invoice date<input type="date" required value={draft.invoiceDate} onChange={(event) => updateField('invoiceDate', event.target.value)} /></label>
                <label>Client name<input required minLength="2" maxLength="100" value={draft.customerName} onChange={(event) => updateField('customerName', event.target.value)} /></label>
                <label>Agent name <span>(optional)</span><input maxLength="100" value={draft.agentName} onChange={(event) => updateField('agentName', event.target.value)} /></label>
                <label>Total persons<input type="number" required min="1" max="99999" step="1" value={draft.totalPersons} onChange={(event) => updateField('totalPersons', event.target.value)} /></label>
                <label>GST percentage<input type="number" min="0" max="100" step="0.01" value={draft.taxRate} onChange={(event) => updateField('taxRate', event.target.value)} /></label>
                <label className="invoice-form-wide">Branch address<input required maxLength="300" value={draft.branchAddress} onChange={(event) => updateField('branchAddress', event.target.value)} /></label>
                <label>GST number <span>(optional)</span><input maxLength="15" value={draft.gstNumber} onChange={(event) => updateField('gstNumber', event.target.value.toUpperCase())} /></label>
              </div>
            </section>

            <section className="invoice-form-section">
              <h3>Billing / recipient information</h3>
              <div className="invoice-form-grid">
                <label>To / recipient<input maxLength="160" value={draft.recipient} onChange={(event) => updateField('recipient', event.target.value)} /></label>
                <label>Billing address<input maxLength="500" value={draft.customerAddress} onChange={(event) => updateField('customerAddress', event.target.value)} /></label>
              </div>
            </section>

            <section className="invoice-form-section">
              <div className="invoice-particulars-heading"><h3>Invoice particulars</h3>
                <button type="button" className="admin-button admin-button-light" disabled={draft.items.length >= 100}
                  onClick={() => updateField('items', [...draft.items, { description: '', quantity: 1, unitPrice: '' }])}>+ Add particular</button>
              </div>
              <div className="invoice-particulars-list">
                {draft.items.map((item, index) => <div className="invoice-particular-row" key={index}>
                  <label>Description / particulars<input required maxLength="160" value={item.description} onChange={(event) => updateItem(index, 'description', event.target.value)} /></label>
                  <label>Quantity<input type="number" required min="1" max="1000" step="1" value={item.quantity} onChange={(event) => updateItem(index, 'quantity', event.target.value)} /></label>
                  <label>Rate (INR)<input type="number" required min="0.01" max="99999999" step="0.01" value={item.unitPrice} onChange={(event) => updateItem(index, 'unitPrice', event.target.value)} /></label>
                  <div className="invoice-particular-amount"><span>Line amount</span><strong>{currency((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}</strong></div>
                  <button type="button" className="admin-icon-button is-danger" aria-label={'Remove particular ' + (index + 1)} disabled={draft.items.length === 1}
                    onClick={() => updateField('items', draft.items.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={15} /></button>
                </div>)}
              </div>
            </section>

            <section className="invoice-form-section invoice-calculation">
              <h3>Invoice calculation</h3>
              <dl><div><dt>Subtotal</dt><dd>{currency(subtotalPaise / 100)}</dd></div>
                <div><dt>GST ({Number(draft.taxRate) || 0}%)</dt><dd>{currency(taxPaise / 100)}</dd></div>
                <div className="invoice-grand-total"><dt>Grand total</dt><dd>{currency(grandTotal)}</dd></div>
              </dl>
            </section>

            <section className="invoice-form-section">
              <h3>Payment tracking</h3>
              <p className="invoice-payment-help">Payment status is calculated from the amount received and invoice total.</p>
              <div className="invoice-form-grid">
                <label>Amount received (INR)<input type="number" min="0" max={grandTotal} step="0.01" value={draft.amountReceived}
                  onChange={(event) => updateField('amountReceived', event.target.value)} /></label>
                <label>Remaining balance (INR)<input value={currency(remainingBalance)} readOnly /></label>
                {amountReceived > 0 && <>
                  <label>Payment date<input type="date" required value={draft.paymentDate} onChange={(event) => updateField('paymentDate', event.target.value)} /></label>
                  <label>Payment method<input required maxLength="60" placeholder="Bank transfer, card, cash..." value={draft.paymentMethod}
                    onChange={(event) => updateField('paymentMethod', event.target.value)} /></label>
                  <label className="invoice-form-wide">Transaction reference <span>(optional)</span><input maxLength="120" value={draft.transactionReference}
                    onChange={(event) => updateField('transactionReference', event.target.value)} /></label>
                </>}
              </div>
            </section>
          </div>
          <footer className="invoice-form-footer">
            <button type="button" className="admin-button admin-button-light" disabled={busy} onClick={() => setDraft(null)}>Cancel</button>
            <button type="submit" className="admin-button admin-button-primary" disabled={busy}>{busy ? 'Saving invoice…' : draft._id ? 'Save changes' : 'Create invoice'}</button>
          </footer>
        </form>
      </div>}

      {pdfPreview && <div className="invoice-preview-backdrop" role="dialog" aria-modal="true" aria-label={'Invoice ' + pdfPreview.invoice.invoiceNumber + ' preview'}>
        <div className="invoice-preview-dialog">
          <header><strong>{pdfPreview.invoice.invoiceNumber}</strong>
            <button type="button" className="admin-icon-button" aria-label="Close preview" onClick={() => { setPdfPreview(null); setPrintOnLoad(false) }}><X size={18} /></button>
          </header>
          <iframe ref={iframeRef} title={'Invoice PDF preview for ' + pdfPreview.invoice.invoiceNumber} src={pdfPreview.url} onLoad={handlePdfLoad} />
        </div>
      </div>}
    </section>
  )
}
