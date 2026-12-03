const test = require('node:test')
const assert = require('node:assert/strict')
const app = require('../app')

test('admin login fails closed when the database is disconnected', async () => {
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })

  try {
    const { port } = server.address()
    const response = await fetch('http://127.0.0.1:' + port + '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.test', password: 'a-valid-looking-password' }),
    })

    assert.equal(response.status, 503)
    assert.match((await response.json()).message, /database is not connected/i)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
