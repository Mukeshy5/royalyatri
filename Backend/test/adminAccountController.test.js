const test = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcryptjs')
const AdminUser = require('../models/AdminUser')
const AdminAccountRequest = require('../models/AdminAccountRequest')
const {
  deleteAdminAccount,
  requestAdminAccount,
  updateAdminAccount,
} = require('../controllers/authController')

const originalFindById = AdminUser.findById
const originalCountDocuments = AdminUser.countDocuments
const originalDeleteOne = AdminUser.deleteOne

test.after(() => {
  AdminUser.findById = originalFindById
  AdminUser.countDocuments = originalCountDocuments
  AdminUser.deleteOne = originalDeleteOne
})

function responseMock() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
    end() {
      this.ended = true
      return this
    },
  }
}

test('rejects deleting the currently signed-in administrator', async () => {
  const response = responseMock()
  let nextCalled = false
  await deleteAdminAccount({
    params: { id: '0123456789abcdef01234567' },
    admin: { id: '0123456789abcdef01234567' },
  }, response, () => { nextCalled = true })

  assert.equal(response.statusCode, 409)
  assert.equal(nextCalled, false)
})

test('prevents deleting the last administrator', async () => {
  const originalFindById = AdminUser.findById
  const originalCountDocuments = AdminUser.countDocuments
  const originalDeleteOne = AdminUser.deleteOne
  let deleteCalled = false
  AdminUser.findById = async (id) => ({ id })
  AdminUser.countDocuments = async () => 1
  AdminUser.deleteOne = async () => { deleteCalled = true }
  try {
    const response = responseMock()
    await deleteAdminAccount({
      params: { id: '0123456789abcdef01234567' },
      admin: { id: 'fedcba987654321001234567' },
    }, response, () => {})

    assert.equal(response.statusCode, 409)
    assert.equal(deleteCalled, false)
  } finally {
    AdminUser.findById = originalFindById
    AdminUser.countDocuments = originalCountDocuments
    AdminUser.deleteOne = originalDeleteOne
  }
})

test('password reset increases session version and hashes the new password', async () => {
  const originalFindById = AdminUser.findById
  const account = {
    _id: '0123456789abcdef01234567',
    displayName: 'Existing Admin',
    email: 'admin@example.test',
    passwordHash: 'old-hash',
    sessionVersion: 4,
    async save() {},
  }
  AdminUser.findById = () => ({ select: async () => account })
  try {
    const response = responseMock()
    await updateAdminAccount({
      params: { id: account._id },
      body: { password: 'a-new-strong-password' },
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assert.equal(account.sessionVersion, 5)
    assert.equal(await bcrypt.compare('a-new-strong-password', account.passwordHash), true)
    assert.equal(bcrypt.getRounds(account.passwordHash), 12)
  } finally {
    AdminUser.findById = originalFindById
  }
})

test('rejects weak passwords when editing an admin account', async () => {
  const response = responseMock()
  await updateAdminAccount({
    params: { id: '0123456789abcdef01234567' },
    body: { password: 'too-short' },
  }, response, () => {})

  assert.equal(response.statusCode, 400)
  assert.match(response.body.errors.password, /12 and 72/)
})

test('persists public account requests with a hashed password', async () => {
  const originalAdminExists = AdminUser.exists
  const originalRequestExists = AdminAccountRequest.exists
  const originalRequestCreate = AdminAccountRequest.create
  let savedRequest
  AdminUser.exists = async () => null
  AdminAccountRequest.exists = async () => null
  AdminAccountRequest.create = async (request) => {
    savedRequest = request
    return { _id: '0123456789abcdef01234567', email: request.email, status: 'pending' }
  }

  try {
    const response = responseMock()
    await requestAdminAccount({
      body: {
        displayName: 'New Admin',
        email: ' New.Admin@example.test ',
        password: 'a-strong-account-password',
      },
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 201)
    assert.equal(savedRequest.email, 'new.admin@example.test')
    assert.equal(await bcrypt.compare('a-strong-account-password', savedRequest.passwordHash), true)
    assert.equal(response.body.data.status, 'pending')
  } finally {
    AdminUser.exists = originalAdminExists
    AdminAccountRequest.exists = originalRequestExists
    AdminAccountRequest.create = originalRequestCreate
  }
})
