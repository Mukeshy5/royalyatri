import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDownLeft, ArrowUpRight, Check, Compass, NotebookPen, Pin, Printer, UserPlus, X,
} from 'lucide-react'
import { companyAddress, supportEmail, supportPhoneNumber } from '../../contactDetails.js'
import { dateLabel, entryTypes, money, toPaise } from './format.js'

function Dialog({ title, label = 'NotesPoint', children, close, busy, error, submit, button, icon }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])

  return createPortal(<dialog ref={dialog} aria-labelledby="np-dialog-title" className="np-dialog"
    onCancel={(event) => { event.preventDefault(); if (!busy) close() }}>
    <form onSubmit={(event) => { event.preventDefault(); if (!busy) submit?.() }}>
      <header>
        <div><span className="admin-eyebrow">{label}</span><h2 id="np-dialog-title">{title}</h2></div>
        <button type="button" className="admin-icon-button" aria-label="Close" onClick={close} disabled={busy}><X size={18} /></button>
      </header>
      <fieldset disabled={busy}>{children}</fieldset>
      {error && <div role="alert" className="admin-alert admin-alert-error">{error}</div>}
      <footer>
        <button type="button" className="admin-button admin-button-light" onClick={close} disabled={busy}>{submit ? 'Cancel' : 'Close'}</button>
        <button type={submit ? 'submit' : 'button'} className="admin-button admin-button-primary" disabled={busy}
          onClick={submit ? undefined : () => window.print()}>
          {icon ?? <Check size={16} />} {busy ? 'Saving…' : button}
        </button>
      </footer>
    </form>
  </dialog>, document.body)
}

export function AgentDialog({ agent = {}, save, ...props }) {
  const [draft, setDraft] = useState({ name: agent.name ?? '', email: agent.email ?? '',
    phone: agent.phone ?? '', address: agent.address ?? '' })
  const bind = (key) => ({ name: key, value: draft[key],
    onChange: (event) => setDraft({ ...draft, [key]: event.target.value }) })
  return <Dialog {...props} label={agent._id || 'Agent directory'} title={agent._id ? 'Edit contact' : 'Add agent'}
    button={agent._id ? 'Save changes' : 'Create agent'} submit={() => save(draft)}>
    <label>Agent name<input {...bind('name')} required minLength={2} maxLength={100} placeholder="Full name or business name" /></label>
    <div className="np-two">
      <label>Contact number<input {...bind('phone')} type="tel" required maxLength={24} placeholder="+91 98765 43210" /></label>
      <label>Email / Gmail<input {...bind('email')} type="email" required maxLength={254} placeholder="agent@gmail.com" /></label>
    </div>
    <label>Address<textarea {...bind('address')} rows={3} required maxLength={350} placeholder="Street, city, state and PIN code" /></label>
    {!agent._id && <p className="np-hint">A unique agent ID will be generated when you save.</p>}
  </Dialog>
}

function AmountInput({ value, setValue, max }) {
  return <label>Amount (₹)<input name="amount" type="number" required inputMode="decimal" step="0.01" min="0.01"
    max={max ?? '999999999.99'} placeholder="0.00" value={value} onChange={(event) => setValue(event.target.value)} /></label>
}

export function EntryDialog({ entry, agents, save, createAgent, ...props }) {
  const [draft, setDraft] = useState({ agentId: '', title: '', body: '', amount: '', dueDate: '', pinned: false, ...entry })
  const [addingAgent, setAddingAgent] = useState(false)
  const [validation, setValidation] = useState('')
  const change = (key, value) => { setDraft({ ...draft, [key]: value }); setValidation('') }
  const note = draft.kind === 'note'
  function submit() {
    const data = { title: draft.title, body: draft.body, kind: draft.kind }
    if (note) return save({ ...data, pinned: draft.pinned, version: draft.__v })
    const amountPaise = toPaise(draft.amount)
    if (!amountPaise) return setValidation('Use a positive rupee amount with up to two decimal places.')
    save({ ...data, amountPaise, agentId: draft.agentId, dueDate: draft.dueDate })
  }

  if (addingAgent) return <AgentDialog {...props} close={() => { props.clearError(); setAddingAgent(false) }}
    save={(data) => createAgent(data, (agent) => { change('agentId', agent._id); setAddingAgent(false) })} />

  return <Dialog {...props} error={validation || props.error} title={entry._id ? 'Edit note' : 'New entry'}
    button={note ? 'Save note' : 'Save amount'} submit={submit}>
    {!entry._id && <div className="np-kinds">{Object.entries(entryTypes).map(([kind, label]) => {
      const Icon = { note: NotebookPen, pay: ArrowUpRight, collect: ArrowDownLeft }[kind]
      return <button key={kind} type="button" aria-pressed={kind === draft.kind} className={'np-' + kind}
        onClick={() => change('kind', kind)}><Icon size={17} /> {label}</button>
    })}</div>}
    {!note && <>
      <div className="np-agent-picker">
        <label>Agent ID · {draft.kind === 'pay' ? 'Pay to agent' : 'Collect from agent'}
          <select name="agentId" required value={draft.agentId} onChange={(event) => change('agentId', event.target.value)}>
            <option value="">Select an agent</option>
            {agents.map((agent) => <option key={agent._id} value={agent._id}>{agent._id} · {agent.name}</option>)}
          </select>
        </label>
        <button type="button" className="admin-button admin-button-light" onClick={() => { props.clearError(); setAddingAgent(true) }}>
          <UserPlus size={16} /> Add agent</button>
      </div>
      <div className="np-two">
        <AmountInput value={draft.amount} setValue={(value) => change('amount', value)} />
        <label>Due date (optional)<input name="dueDate" type="date" value={draft.dueDate} onChange={(event) => change('dueDate', event.target.value)} /></label>
      </div>
    </>}
    <label>{note ? 'Title' : 'Payment for'}<input name="title" required maxLength={140} placeholder={note ? 'Note title' : 'e.g. Jaipur hotel booking'}
      value={draft.title} onChange={(event) => change('title', event.target.value)} /></label>
    <label>{note ? 'Note' : 'Internal note (optional)'}<textarea name="body" rows={note ? 6 : 2} maxLength={8000}
      placeholder="Write details here…" value={draft.body} onChange={(event) => change('body', event.target.value)} /></label>
    {note && <label className="np-check"><input type="checkbox" checked={draft.pinned} onChange={(event) => change('pinned', event.target.checked)} />
      <Pin size={15} /> Pin to top</label>}
  </Dialog>
}

export function PaymentDialog({ entry, agent, save, ...props }) {
  const [amount, setAmount] = useState((entry.balancePaise / 100).toFixed(2))
  const [method, setMethod] = useState('UPI')
  const [reference, setReference] = useState('')
  const [requestId] = useState(() => crypto.randomUUID())
  const [validation, setValidation] = useState('')
  const paise = toPaise(amount)
  const outgoing = entry.kind === 'pay'

  function submit() {
    if (!paise || paise > entry.balancePaise) return setValidation('Enter an amount within the outstanding balance.')
    save({ amountPaise: paise, expectedBalance: entry.balancePaise, requestId, method, reference })
  }

  return <Dialog {...props} label="Payment slip" title={outgoing ? 'Payment to agent' : 'Payment from agent'}
    error={validation || props.error} submit={submit} button="Confirm & print" icon={<Printer size={16} />}>
    <div className="np-payment-summary"><strong>{agent.name} · {entry.agentId}</strong><p>{entry.title}</p>
      <div>Outstanding <strong>{money(entry.balancePaise)}</strong></div></div>
    <div className="np-two">
      <AmountInput value={amount} setValue={(value) => { setValidation(''); setAmount(value) }} max={entry.balancePaise / 100} />
      <label>Payment method<select name="method" value={method} onChange={(event) => setMethod(event.target.value)}>
        {['UPI', 'Cash', 'Bank transfer', 'Cheque', 'Other'].map((item) => <option key={item}>{item}</option>)}
      </select></label>
    </div>
    <label>Transaction reference (optional)<input name="reference" maxLength={100} placeholder="UTR, cheque or receipt number"
      value={reference} onChange={(event) => setReference(event.target.value)} /></label>
    <p className="np-hint">Remaining after payment <strong>{paise && paise <= entry.balancePaise ? money(entry.balancePaise - paise) : '—'}</strong></p>
    <label className="np-check"><input key={amount} required type="checkbox" disabled={!paise || paise > entry.balancePaise} />
      I confirm that {paise ? money(paise) : 'the amount'} has been {outgoing ? 'paid to' : 'received from'} this agent.</label>
    <p className="np-disclaimer">This saves the payment and opens the print dialog. Cancelling the print will keep the payment recorded.</p>
  </Dialog>
}

export function SlipDialog({ entry, payment, autoPrint, close }) {
  useEffect(() => {
    if (!autoPrint) return
    window.addEventListener('afterprint', close, { once: true })
    return () => window.removeEventListener('afterprint', close)
  }, [autoPrint, close])

  useEffect(() => {
    if (!autoPrint) return
    const frame = requestAnimationFrame(() => window.print())
    return () => cancelAnimationFrame(frame)
  }, [autoPrint])

  const { agent } = payment
  return <Dialog close={close} title={autoPrint ? 'Payment recorded' : 'Payment slip'} label="NotesPoint"
    button="Print slip" icon={<Printer size={16} />}>
    <article className="np-slip">
      <header><Compass size={30} /><strong>Royal Yatri</strong><span>Payment slip</span></header>
      <p>{companyAddress} · {supportPhoneNumber}<br />{supportEmail}</p>
      <div className="np-slip-id">{payment.slipNumber}<br />{dateLabel(payment.createdAt, true)} IST</div>
      <section><small>{entry.kind === 'pay' ? 'Paid to' : 'Received from'} · {entry.agentId}</small>
        <h3>{agent.name}</h3><p>{agent.address}<br />{agent.phone} · {agent.email}</p></section>
      <dl>
        <div><dt>Payment for</dt><dd>{entry.title}</dd></div>
        <div><dt>Method</dt><dd>{payment.method}</dd></div>
        {payment.reference && <div><dt>Reference</dt><dd>{payment.reference}</dd></div>}
        <div><dt>Previous balance</dt><dd>{money(payment.amountPaise + payment.balancePaise)}</dd></div>
        <div className="np-slip-amount"><dt>{entry.kind === 'pay' ? 'Amount paid' : 'Amount received'}</dt><dd>{money(payment.amountPaise)}</dd></div>
        <div><dt>Balance remaining</dt><dd>{money(payment.balancePaise)}</dd></div>
      </dl>
      <footer><span>Agent signature</span><span>Authorised signature</span></footer>
    </article>
  </Dialog>
}
