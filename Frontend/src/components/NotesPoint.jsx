import { useEffect, useState } from 'react'
import {
  ArrowDownLeft, ArrowRight, ArrowUpRight, BookOpenText, CheckCircle2, ContactRound,
  Mail, MapPin, NotebookPen, Pencil, Phone, Pin, Plus, Printer, ReceiptText, RefreshCw,
  Search, Trash2, UserPlus, X,
} from 'lucide-react'
import { AgentDialog, EntryDialog, PaymentDialog, SlipDialog } from './notes/NoteDialogs.jsx'
import { dateLabel, entryTypes, money, today } from './notes/format.js'
import '../css/notes-point.css'

const filters = { all: 'All entries', note: 'Notes', pay: 'To pay', collect: 'To collect', slips: 'Payment slips' }
const icons = { pay: ArrowUpRight, collect: ArrowDownLeft, note: NotebookPen }
const matches = (query, ...values) => values.some((text) => text?.toLowerCase().includes(query))
const replaceRecord = (items, record) => [record, ...items.filter((item) => item._id !== record._id)]

function AgentCard({ agent, balances, edit, openLedger }) {
  return <article className="np-contact">
    <header>
      <span className="np-initials">{agent.name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()}</span>
      <div><h2>{agent.name}</h2><small>{agent._id}</small></div>
      <button className="admin-icon-button" aria-label={'Edit ' + agent.name} onClick={edit}><Pencil size={15} /></button>
    </header>
    <address>
      <a href={'tel:' + agent.phone}><Phone size={15} />{agent.phone}</a>
      <a href={'mailto:' + agent.email}><Mail size={15} />{agent.email}</a>
      <p><MapPin size={15} />{agent.address}</p>
    </address>
    <div className="np-contact-balances">
      <div className="np-pay">To pay<strong>{money(balances.pay)}</strong></div>
      <div className="np-collect">To collect<strong>{money(balances.collect)}</strong></div>
    </div>
    <button className="admin-text-button" onClick={() => openLedger(agent._id)}>Open NotesPoint <ArrowRight size={15} /></button>
  </article>
}

function Entry({ entry, agent, open, remove }) {
  const { kind, title, body, payments, balancePaise, amountPaise, dueDate } = entry
  const Icon = icons[kind]
  const note = kind === 'note'
  const overdue = balancePaise > 0 && dueDate && dueDate < today()
  return <article className={'np-row np-' + kind}>
    <span className="np-symbol"><Icon size={20} /></span>
    <div className="np-row-text">
      <div className="np-meta">
        <strong>{entryTypes[kind]}</strong>
        {entry.pinned && <span><Pin size={12} /> Pinned</span>}
        <time>{dateLabel(entry.createdAt)}</time>
        {dueDate && balancePaise > 0 && <span className={overdue ? 'is-overdue' : ''}>{overdue ? 'Overdue' : 'Due'} · {dateLabel(dueDate)}</span>}
      </div>
      <h3>{title}</h3>
      {!note && <p>{agent?.name} <span>· {entry.agentId}</span></p>}
      {body && <p className="np-body">{body}</p>}
      {payments.length > 0 && <details className="np-history">
        <summary>{payments.length} payment {payments.length === 1 ? 'slip' : 'slips'}</summary>
        {payments.map((payment) => <button key={payment.slipNumber} onClick={() => open({ type: 'slip', entry, payment })}>
          <Printer size={14} />{money(payment.amountPaise)} · {payment.method} · {dateLabel(payment.createdAt)}
        </button>)}
      </details>}
    </div>
    {!note && <div className="np-due">
      {balancePaise > 0 ? <strong>{money(balancePaise)}</strong> : <strong className="np-settled"><CheckCircle2 size={15} /> Settled</strong>}
      <small>{payments.length ? 'of ' + money(amountPaise) : 'Outstanding'}</small>
    </div>}
    <div className="np-actions">
      {note && <button className="admin-icon-button" onClick={() => open({ type: 'entry', entry })}
        aria-label={'Edit ' + title}><Pencil size={15} /></button>}
      {!note && (balancePaise > 0
        ? <button className="admin-button admin-button-light" onClick={() => open({ type: 'payment', entry })}>
          <ReceiptText size={15} /> {kind === 'pay' ? 'Record payment' : 'Record receipt'}</button>
        : <button className="admin-button admin-button-light" onClick={() => open({ type: 'slip', entry, payment: payments.at(-1) })}>
          <Printer size={15} /> View slip</button>)}
      {!payments.length && <button className="admin-icon-button is-danger" aria-label={'Delete ' + title}
        onClick={remove}><Trash2 size={15} /></button>}
    </div>
  </article>
}

function SlipRow({ entry, payment, open }) {
  return <article className={'np-row np-' + entry.kind}>
    <span className="np-symbol"><ReceiptText size={20} /></span>
    <div className="np-row-text">
      <div className="np-meta"><strong>{entry.kind === 'pay' ? 'Paid' : 'Received'}</strong>{dateLabel(payment.createdAt, true)}</div>
      <h3>{payment.agent.name} · {entry.agentId}</h3>
      <p>{entry.title} · {payment.method}{payment.reference && ' · ' + payment.reference}</p>
      <small>{payment.slipNumber} · {payment.recordedBy}</small>
    </div>
    <div className="np-due"><strong>{money(payment.amountPaise)}</strong></div>
    <div className="np-actions"><button className="admin-button admin-button-light"
      onClick={() => open({ type: 'slip', entry, payment })}><Printer size={15} /> View slip</button></div>
  </article>
}

export default function NotesPoint({ directory, initialAgent, heading, subtitle, apiRequest, openLedger }) {
  const [agents, setAgents] = useState([])
  const [entries, setEntries] = useState([])
  const [agentId, setAgentId] = useState(initialAgent)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [outstanding, setOutstanding] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [busy, setBusy] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/admin/notebook').then(({ data }) => {
      if (!active) return
      setAgents(data.agents)
      setEntries(data.entries)
    }).catch((reason) => {
      if (active) setLoadError(reason.status === 404 ? 'NotesPoint is unavailable on this API. Check the backend deployment.' : reason.message)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [apiRequest, reload])

  function refresh() {
    setLoading(true)
    setLoadError('')
    setReload((count) => count + 1)
    setError('')
    setNotice('')
  }
  function open(next) {
    setDialog(next)
    setError('')
    setNotice('')
  }
  function choose(next) {
    setFilter(next)
    setOutstanding(false)
    if (next === 'note') setAgentId('')
  }
  function addEntry(kind) {
    open({ type: 'entry', entry: { kind: kind ?? (['pay', 'collect'].includes(filter) ? filter : agentId ? 'pay' : 'note'), agentId } })
  }
  async function commit(path, method, payload, done) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await apiRequest('/admin/' + path, { method, body: JSON.stringify(payload) })
      done(result.data)
    } catch (reason) {
      if (reason.status === 409 && dialog?.type === 'payment') {
        setDialog(null)
        refresh()
      }
      setError(reason.message)
    } finally {
      setBusy(false)
    }
  }
  function saveAgent(draft, then) {
    const id = dialog.agent?._id
    commit(id ? 'agents/' + id : 'agents', id ? 'PATCH' : 'POST', draft, (agent) => {
      setAgents(replaceRecord(agents, agent))
      if (then) return then(agent)
      setDialog(null)
      setQuery('')
      setNotice(agent.name + ' saved · ' + agent._id)
    })
  }
  function saveEntry(draft) {
    const id = dialog.entry._id
    commit(id ? 'notes/' + id : 'notes', id ? 'PATCH' : 'POST', draft, (entry) => {
      setEntries(replaceRecord(entries, entry))
      setQuery('')
      setAgentId(agentId && entry.agentId ? entry.agentId : '')
      choose('all')
      setDialog(null)
      setNotice(entry.kind === 'note' ? 'Note saved.' : entryTypes[entry.kind] + ' · ' + money(entry.amountPaise) + ' saved for ' + entry.agentId)
    })
  }
  function savePayment(draft) {
    commit('notes/' + dialog.entry._id + '/payments', 'POST', draft, (entry) => {
      const payment = entry.payments.find((item) => item.requestId === draft.requestId)
      setDialog({ type: 'slip', entry, payment, autoPrint: true })
    })
  }
  function closeSlip() {
    // A completed payment is already persisted. Closing the print dialog only updates the view.
    if (dialog.autoPrint) {
      const { entry } = dialog
      setEntries(replaceRecord(entries, entry))
      setOutstanding(false)
      setNotice('Payment saved · ' + money(entry.balancePaise) + ' remaining for ' + entry.agentId)
    }
    setDialog(null)
  }
  function remove(entry) {
    if (!window.confirm('Delete “' + entry.title + '”? This cannot be undone.')) return
    commit('notes/' + entry._id, 'DELETE', undefined, () => {
      setEntries(entries.filter((item) => item._id !== entry._id))
      setNotice('Entry deleted.')
    })
  }

  const byId = new Map(agents.map((agent) => [agent._id, agent]))
  const balances = new Map(agents.map((agent) => [agent._id, { pay: 0, collect: 0 }]))
  const totals = { pay: 0, collect: 0, note: 0 }
  const pending = { pay: 0, collect: 0 }
  const scoped = entries.filter((entry) => !agentId || agentId === entry.agentId)
  for (const entry of scoped) {
    if (entry.kind === 'note') totals.note++
    else {
      const balance = balances.get(entry.agentId)
      if (balance) balance[entry.kind] += entry.balancePaise
      totals[entry.kind] += entry.balancePaise
      if (entry.balancePaise > 0) pending[entry.kind]++
    }
  }
  const needle = query.trim().toLowerCase()
  const contacts = agents.filter((agent) => matches(needle, agent.name, agent.email, agent._id, agent.phone, agent.address))
  const visible = scoped.filter((entry) => (filter === 'all' || filter === entry.kind) &&
    (!outstanding || entry.balancePaise > 0) &&
    matches(needle, entry.title, entry.body, entry.agentId, byId.get(entry.agentId)?.name))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
  const slips = filter === 'slips' ? scoped.flatMap((entry) => entry.payments
    .filter((payment) => matches(needle, entry.title, entry.agentId, payment.agent.name, payment.reference, payment.slipNumber, payment.method))
    .map((payment) => ({ entry, payment }))).sort((a, b) => b.payment.createdAt.localeCompare(a.payment.createdAt)) : []
  const count = directory ? contacts.length : filter === 'slips' ? slips.length : visible.length
  const modalProps = { busy, error, close: () => open(null), clearError: () => setError('') }

  return <div className="np-workspace">
    <div className="admin-page-heading">
      <div><h1>{heading}</h1><p>{subtitle}</p></div>
      <div className="np-actions">
        <button className="admin-icon-button" aria-label="Refresh records" disabled={loading || busy} onClick={refresh}><RefreshCw size={16} /></button>
        <button className="admin-button admin-button-primary" disabled={loading || busy || Boolean(loadError)}
          onClick={() => directory ? open({ type: 'agent' }) : addEntry()}>
          {directory ? <><UserPlus size={17} /> Add agent</> : <><Plus size={17} /> New entry</>}
        </button>
      </div>
    </div>
    {!dialog && (error || notice) && <div className={'admin-alert ' + (error ? 'admin-alert-error' : 'admin-alert-success')} role="status">
      {error || notice}<button aria-label="Dismiss message" onClick={() => open(null)}><X size={16} /></button>
    </div>}
    {loading ? <p className="admin-empty">Loading records…</p>
      : loadError ? <div className="admin-alert admin-alert-error" role="alert">{loadError}<button onClick={refresh}>Retry</button></div> : <>
      {agentId && <div className="np-scope"><ContactRound size={18} />{byId.get(agentId)?.name} · {agentId}
        <button onClick={() => setAgentId('')}>Show all agents <X size={14} /></button></div>}
      <section className="admin-stats np-stats" aria-label="NotesPoint overview">
        {['pay', 'collect'].map((kind) => {
          const Icon = icons[kind]
          return <article className={'np-' + kind} key={kind}>
            <span><Icon size={18} /> {kind === 'pay' ? 'To pay agents' : 'To collect from agents'}</span>
            <strong>{money(totals[kind])}</strong><small>{pending[kind]} outstanding</small>
          </article>
        })}
        <article className="np-note">
          <span>{directory || agentId ? <><ContactRound size={18} />{directory ? 'Agents' : 'Agent entries'}</>
            : <><NotebookPen size={18} /> Normal notes</>}</span>
          <strong>{directory ? agents.length : agentId ? scoped.length : totals.note}</strong>
          <small>{directory ? 'In your directory' : agentId ? 'Including settled entries' : scoped.filter((item) => item.pinned).length + ' pinned'}</small>
        </article>
      </section>
      <section className="np-list">
        {!directory && <div className="np-tabs" aria-label="Entry filters">
          {Object.entries(filters).map(([key, label]) => <button key={key} aria-label={label} aria-pressed={filter === key}
            onClick={() => choose(key)}>
            <span>{label}</span><span className="np-compact">{key === 'all' ? 'All' : key === 'slips' ? 'Slips' : label}</span>
          </button>)}
        </div>}
        <div className="np-tools">
          <label className="admin-search"><Search size={17} /><input type="search" placeholder={directory ? 'Search ID, name, phone or email' :
            filter === 'slips' ? 'Search slip, agent or reference' : 'Search notes, name or agent ID'}
            value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          {!directory && filter !== 'note' && <>
            <select aria-label="Filter by agent" value={agentId} onChange={(event) => setAgentId(event.target.value)}>
              <option value="">All agents</option>
              {agents.map((agent) => <option key={agent._id} value={agent._id}>{agent.name} · {agent._id}</option>)}
            </select>
            {filter !== 'slips' && <label className="np-check"><input type="checkbox" checked={outstanding}
              onChange={(event) => setOutstanding(event.target.checked)} /> Outstanding only</label>}
          </>}
          <small>{count} {count === 1 ? 'record' : 'records'}</small>
        </div>
        {count === 0 ? <div className="np-empty">
          {directory ? <ContactRound size={32} /> : <BookOpenText size={32} />}
          <h2>{query || outstanding ? 'No matching records' : directory ? 'Your agent directory is empty'
            : filter === 'slips' ? 'No payments recorded' : 'No entries yet'}</h2>
          {query || outstanding ? <button className="admin-text-button" onClick={() => { setQuery(''); setOutstanding(false) }}>Clear search and filters</button>
            : directory ? <button className="admin-text-button" onClick={() => open({ type: 'agent' })}>Add your first agent <ArrowRight size={15} /></button>
            : filter === 'slips' ? <p>Record a payment or receipt on an agent entry to create a slip.</p>
            : <div className="np-start">{Object.entries(entryTypes).filter(([kind]) => !agentId || kind !== 'note').map(([kind, label]) =>
              <button key={kind} className="admin-button admin-button-light" onClick={() => addEntry(kind)}><Plus size={15} /> {label}</button>)}</div>}
        </div> : directory ? <div className="np-directory">{contacts.map((agent) =>
          <AgentCard key={agent._id} agent={agent} balances={balances.get(agent._id)}
            edit={() => open({ type: 'agent', agent })} openLedger={openLedger} />)}</div>
          : filter === 'slips' ? slips.map(({ entry, payment }) =>
            <SlipRow key={payment.slipNumber} entry={entry} payment={payment} open={open} />)
          : visible.map((entry) => <Entry key={entry._id} entry={entry} agent={byId.get(entry.agentId)}
            open={open} remove={() => remove(entry)} />)}
      </section>
    </>}
    {dialog?.type === 'agent' && <AgentDialog {...modalProps} agent={dialog.agent} save={saveAgent} />}
    {dialog?.type === 'entry' && <EntryDialog {...modalProps} entry={dialog.entry} agents={agents} save={saveEntry} createAgent={saveAgent} />}
    {dialog?.type === 'payment' && <PaymentDialog {...modalProps} entry={dialog.entry} agent={byId.get(dialog.entry.agentId)} save={savePayment} />}
    {dialog?.type === 'slip' && <SlipDialog {...dialog} close={closeSlip} />}
  </div>
}
