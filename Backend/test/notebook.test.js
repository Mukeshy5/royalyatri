const assert = require('node:assert/strict')
const test = require('node:test')
const { randomBytes, randomUUID } = require('node:crypto')
const { once } = require('node:events')
const mongoose = require('mongoose')
const connectDatabase = require('../config/database')

test('NotesPoint protects contacts and records payments once against the correct balance', {
  skip: !process.env.NOTEBOOK_TEST_MONGO_URI,
}, async (t) => {
  const origin = 'http://localhost:5173'
  const dbName = 'royalyatri_notebook_test_' + randomBytes(8).toString('hex')
  Object.assign(process.env, {
    MONGODB_URI: process.env.NOTEBOOK_TEST_MONGO_URI, MONGODB_DATABASE: dbName, CORS_ORIGIN: origin,
    ADMIN_EMAIL: 'notes@example.test', ADMIN_PASSWORD: randomBytes(18).toString('hex'),
    JWT_SECRET: randomBytes(32).toString('hex'),
  })
  t.after(async () => {
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  })
  await connectDatabase()
  const server = require('../app').listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const base = 'http://127.0.0.1:' + server.address().port + '/api/admin/'
  let cookie = ''
  const request = async (path, method, body, status = 200) => {
    const result = await fetch(base + path, {
      method, headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (path === 'login') cookie = result.headers.getSetCookie()[0].split(';')[0]
    const payload = result.status === 204 ? {} : await result.json()
    assert.equal(result.status, status, method + ' ' + path + ' ' + JSON.stringify(payload))
    return payload.data
  }
  await request('notebook', 'GET', undefined, 401)
  await request('agents', 'POST', {}, 401)
  await request('login', 'POST', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })
  assert.equal((await fetch(base + 'notes', { method: 'POST', headers: { Cookie: cookie } })).status, 403)

  const contact = { name: 'Test Agent', phone: '+91 91234 56789', email: 'agent@example.test', address: 'Jaipur' }
  await request('agents', 'POST', { ...contact, phone: '1' }, 400)
  const agent = await request('agents', 'POST', contact, 201)
  assert.match(agent._id, /^AG-[0-9A-F]{8}$/)
  await request('agents', 'POST', contact, 409)
  const note = await request('notes', 'POST', { kind: 'note', title: 'Trip', body: 'Call today', amountPaise: 1234 }, 201)
  assert.equal(note.balancePaise, 0)
  const changed = await request('notes/' + note._id, 'PATCH', { version: note.__v, title: 'Trip', body: 'Updated', pinned: true })
  assert.equal(changed.pinned, true)
  await request('notes/' + note._id, 'PATCH', { version: note.__v, title: 'Stale' }, 409)
  await request('notes/' + note._id, 'DELETE', undefined, 204)

  const draft = { kind: 'pay', title: 'Deposit', amountPaise: 140023, agentId: agent._id }
  await request('notes', 'POST', { ...draft, agentId: 'missing' }, 400)
  await request('notes', 'POST', { ...draft, amountPaise: 0.1 }, 400)
  await request('notes', 'POST', { ...draft, dueDate: '2027-02-30' }, 400)
  const outgoing = await request('notes', 'POST', draft, 201)
  const incoming = await request('notes', 'POST', { ...draft, kind: 'collect' }, 201)
  const path = 'notes/' + outgoing._id
  const payments = path + '/payments'
  const partial = { amountPaise: 100023, expectedBalance: 140023, method: 'UPI', reference: 'TEST', requestId: randomUUID() }
  await request(payments, 'POST', { ...partial, amountPaise: 140024 }, 400)
  await request(payments, 'POST', { ...partial, amountPaise: -1 }, 400)
  await request(payments, 'POST', { ...partial, method: 'invalid' }, 400)
  const first = await request(payments, 'POST', partial, 201)
  assert.equal(first.balancePaise, 40000)
  assert.equal(first.payments[0].balancePaise, 40000)
  const retry = await request(payments, 'POST', partial)
  assert.deepEqual(retry.payments, first.payments)
  await request(payments, 'POST', { ...partial, requestId: randomUUID() }, 409)
  await request(path, 'DELETE', undefined, 409)
  await request(path, 'PATCH', { version: first.__v, title: 'Changed' }, 409)
  const edited = await request('agents/' + agent._id, 'PATCH', { ...contact, name: 'Updated Agent' })
  assert.equal(edited._id, agent._id)

  const final = { amountPaise: 40000, expectedBalance: 40000, method: 'Cash' }
  const concurrent = await Promise.all([1, 2].map(() => fetch(base + payments, {
    method: 'POST', headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...final, requestId: randomUUID() }),
  })))
  assert.deepEqual(concurrent.map((response) => response.status).sort(), [201, 409])
  const { entries } = await request('notebook', 'GET')
  const paid = entries.find((item) => item._id === outgoing._id)
  assert.equal(paid.balancePaise, 0)
  assert.equal(paid.payments.length, 2)
  assert.equal(paid.payments[0].agent.name, agent.name)
  assert.equal(paid.payments[1].agent.name, edited.name)
  assert.notEqual(paid.payments[0].slipNumber, paid.payments[1].slipNumber)
  assert.equal(entries.find((item) => item._id === incoming._id).balancePaise, draft.amountPaise)
  const received = await request('notes/' + incoming._id + '/payments', 'POST', { ...partial, requestId: randomUUID() }, 201)
  assert.equal(received.balancePaise, 40000)
})
