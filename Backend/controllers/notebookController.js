const mongoose = require('mongoose')
const Agent = require('../models/Agent')
const NotebookEntry = require('../models/NotebookEntry')

const clean = (value) => typeof value === 'string' ? value.trim() : ''
const validAmount = (amount) => Number.isSafeInteger(amount) && amount > 0 && amount <= 99999999999

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

async function readNotebook(_request, response) {
  const [agents, entries] = await Promise.all([
    Agent.find().sort({ name: 1 }).lean(),
    NotebookEntry.find().sort({ updatedAt: -1 }).lean(),
  ])
  response.json({ data: { agents, entries } })
}

async function saveAgent(request, response) {
  const input = request.body ?? {}
  const data = {
    name: clean(input.name), address: clean(input.address),
    email: clean(input.email).toLowerCase(), phone: clean(input.phone).replace(/[\s()-]/g, ''),
  }
  if (data.name.length < 2 || !data.address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      !/^\+?\d{7,15}$/.test(data.phone)) {
    return response.status(400).json({ message: 'Enter a name, address, valid email and contact number.' })
  }
  const { id } = request.params
  try {
    const agent = id
      ? await Agent.findByIdAndUpdate(id, { $set: data }, { returnDocument: 'after', runValidators: true })
      : await Agent.create(data)
    if (!agent) return response.status(404).json({ message: 'Agent not found.' })
    response.status(id ? 200 : 201).json({ data: agent })
  } catch (error) {
    if (error.code !== 11000) throw error
    response.status(409).json({ message: 'An agent with this email and phone already exists.' })
  }
}

async function createEntry(request, response) {
  const input = request.body ?? {}
  const kind = input.kind
  const title = clean(input.title)
  if (!['note', 'pay', 'collect'].includes(kind) || !title) {
    return response.status(400).json({ message: 'Choose an entry type and enter a title.' })
  }
  const data = { kind, title, body: clean(input.body), createdBy: request.admin.email }
  if (kind === 'note') {
    data.pinned = input.pinned === true
  } else {
    const agentId = clean(input.agentId).toUpperCase()
    if (!validAmount(input.amountPaise) || (input.dueDate && !validDate(input.dueDate))) {
      return response.status(400).json({ message: 'Check the amount and due date.' })
    }
    if (!agentId || !await Agent.exists({ _id: agentId })) {
      return response.status(400).json({ message: 'Choose an existing agent ID.' })
    }
    Object.assign(data, { agentId, amountPaise: input.amountPaise, balancePaise: input.amountPaise, dueDate: input.dueDate || '' })
  }
  response.status(201).json({ data: await NotebookEntry.create(data) })
}

async function editNote(request, response) {
  const input = request.body ?? {}
  if (!Number.isSafeInteger(input.version)) return response.status(400).json({ message: 'Missing note version.' })
  const note = await NotebookEntry.findOneAndUpdate(
    { _id: request.params.id, kind: 'note', __v: input.version },
    { $set: { title: clean(input.title), body: clean(input.body), pinned: input.pinned === true }, $inc: { __v: 1 } },
    { returnDocument: 'after', runValidators: true },
  )
  if (!note) return response.status(409).json({ message: 'This note is unavailable or has changed. Refresh and reopen it.' })
  response.json({ data: note })
}

async function deleteEntry(request, response) {
  const entry = await NotebookEntry.findOneAndDelete({ _id: request.params.id, 'payments.0': { $exists: false } })
  if (!entry) return response.status(409).json({ message: 'Entry missing or already paid. Payment history cannot be deleted.' })
  response.status(204).end()
}

async function recordPayment(request, response) {
  const { amountPaise, expectedBalance, method, requestId, reference = '' } = request.body ?? {}
  if (!validAmount(amountPaise) || !validAmount(expectedBalance) || amountPaise > expectedBalance ||
      typeof requestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(requestId) ||
      typeof method !== 'string' || typeof reference !== 'string' || reference.trim().length > 100) {
    return response.status(400).json({ message: 'Check the payment amount, method and reference.' })
  }
  const id = request.params.id
  const entry = await NotebookEntry.findById(id).lean()
  if (!entry || entry.kind === 'note') return response.status(404).json({ message: 'Agent entry not found.' })
  const agent = await Agent.findById(entry.agentId).lean()
  if (!agent) return response.status(404).json({ message: 'Agent not found.' })

  const payment = {
    requestId, amountPaise, balancePaise: expectedBalance - amountPaise, method,
    slipNumber: 'PS-' + new mongoose.Types.ObjectId().toString().toUpperCase(),
    reference: reference.trim(), recordedBy: request.admin.email,
    agent: { name: agent.name, address: agent.address, phone: agent.phone, email: agent.email },
  }
  // One conditional write prevents double posting, even on standalone MongoDB.
  const updated = await NotebookEntry.findOneAndUpdate(
    { _id: id, balancePaise: expectedBalance, 'payments.requestId': { $ne: requestId } },
    { $push: { payments: payment }, $inc: { balancePaise: -amountPaise, __v: 1 } },
    { returnDocument: 'after', runValidators: true },
  )
  if (updated) return response.status(201).json({ data: updated })

  const current = await NotebookEntry.findById(id).lean()
  const previous = current?.payments.find((item) => item.requestId === requestId)
  if (previous && previous.amountPaise === amountPaise && previous.balancePaise === payment.balancePaise &&
      previous.method === method && previous.reference === payment.reference && previous.recordedBy === payment.recordedBy) {
    return response.json({ data: current })
  }
  response.status(409).json({ message: 'This balance has changed. Review the latest slips before recording another payment.' })
}

module.exports = { readNotebook, saveAgent, createEntry, editNote, deleteEntry, recordPayment }
