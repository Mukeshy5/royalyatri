const test = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')
const AdminUser = require('../models/AdminUser')
const {
  ADMIN_SESSION_COOKIE,
  JWT_AUDIENCE,
  JWT_ISSUER,
  getAdminCookieOptions,
  isSecureJwtSecret,
  validateAuthConfiguration,
} = require('../config/adminAuth')
const requireAdmin = require('../middleware/requireAdmin')

const originalEnvironment = {
  jwtSecret: process.env.JWT_SECRET,
  corsOrigin: process.env.CORS_ORIGIN,
  nodeEnv: process.env.NODE_ENV,
  cookieSameSite: process.env.ADMIN_COOKIE_SAME_SITE,
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
}
const originalFindById = AdminUser.findById
const testSecret = 'test-secret-with-at-least-thirty-two-bytes'

process.env.JWT_SECRET = testSecret
process.env.CORS_ORIGIN = 'https://admin.example.test'
process.env.NODE_ENV = 'test'
delete process.env.ADMIN_COOKIE_SAME_SITE

test.before(() => {
  AdminUser.findById = (id) => ({
    select: async () => id === 'admin-id'
      ? { _id: id, email: 'admin@example.test', role: 'admin', sessionVersion: 0 }
      : null,
  })
})

test.after(() => {
  AdminUser.findById = originalFindById
  if (originalEnvironment.jwtSecret === undefined) delete process.env.JWT_SECRET
  else process.env.JWT_SECRET = originalEnvironment.jwtSecret
  if (originalEnvironment.corsOrigin === undefined) delete process.env.CORS_ORIGIN
  else process.env.CORS_ORIGIN = originalEnvironment.corsOrigin
  if (originalEnvironment.nodeEnv === undefined) delete process.env.NODE_ENV
  else process.env.NODE_ENV = originalEnvironment.nodeEnv
  if (originalEnvironment.cookieSameSite === undefined) delete process.env.ADMIN_COOKIE_SAME_SITE
  else process.env.ADMIN_COOKIE_SAME_SITE = originalEnvironment.cookieSameSite
  if (originalEnvironment.adminEmail === undefined) delete process.env.ADMIN_EMAIL
  else process.env.ADMIN_EMAIL = originalEnvironment.adminEmail
  if (originalEnvironment.adminPassword === undefined) delete process.env.ADMIN_PASSWORD
  else process.env.ADMIN_PASSWORD = originalEnvironment.adminPassword
})

function requestWith({ method = 'GET', token, origin } = {}) {
  const headers = {}
  if (origin) headers.origin = origin
  return {
    method,
    cookies: token ? { [ADMIN_SESSION_COOKIE]: token } : {},
    get(name) { return headers[name.toLowerCase()] },
  }
}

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
  }
}

function createToken(overrides = {}) {
  return jwt.sign({
    role: 'admin',
    email: 'admin@example.test',
    sessionVersion: 0,
    ...overrides,
  }, testSecret, {
    algorithm: 'HS256',
    audience: JWT_AUDIENCE,
    expiresIn: '1h',
    issuer: JWT_ISSUER,
    subject: 'admin-id',
  })
}

test('requires a private JWT secret and strong initial admin password', () => {
  assert.equal(isSecureJwtSecret('short'), false)
  assert.equal(isSecureJwtSecret('replace-with-a-random-secret-at-least-32-characters-long'), false)
  assert.equal(isSecureJwtSecret(testSecret), true)

  const priorSecret = process.env.JWT_SECRET
  const priorPassword = process.env.ADMIN_PASSWORD
  process.env.JWT_SECRET = 'short'
  process.env.ADMIN_EMAIL = 'admin@example.test'
  process.env.ADMIN_PASSWORD = 'password123'
  assert.throws(validateAuthConfiguration, /JWT_SECRET/)

  process.env.JWT_SECRET = testSecret
  assert.throws(validateAuthConfiguration, /ADMIN_PASSWORD/)

  if (priorSecret === undefined) delete process.env.JWT_SECRET
  else process.env.JWT_SECRET = priorSecret
  if (priorPassword === undefined) delete process.env.ADMIN_PASSWORD
  else process.env.ADMIN_PASSWORD = priorPassword
  if (originalEnvironment.adminEmail === undefined) delete process.env.ADMIN_EMAIL
  else process.env.ADMIN_EMAIL = originalEnvironment.adminEmail
})

test('uses an HttpOnly cookie and requires HTTPS for cross-site cookies', () => {
  process.env.ADMIN_COOKIE_SAME_SITE = 'none'
  const options = getAdminCookieOptions()
  assert.equal(options.httpOnly, true)
  assert.equal(options.secure, true)
  assert.equal(options.sameSite, 'none')
  assert.equal(options.path, '/api/admin')
  delete process.env.ADMIN_COOKIE_SAME_SITE
})

test('defaults to a secure cross-site cookie in production', () => {
  const previousNodeEnv = process.env.NODE_ENV
  const previousSameSite = process.env.ADMIN_COOKIE_SAME_SITE
  process.env.NODE_ENV = 'production'
  delete process.env.ADMIN_COOKIE_SAME_SITE
  try {
    const options = getAdminCookieOptions()
    assert.equal(options.sameSite, 'none')
    assert.equal(options.secure, true)
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousNodeEnv
    if (previousSameSite === undefined) delete process.env.ADMIN_COOKIE_SAME_SITE
    else process.env.ADMIN_COOKIE_SAME_SITE = previousSameSite
  }
})

test('defaults to a secure cross-site cookie for HTTPS frontend requests', () => {
  const previousNodeEnv = process.env.NODE_ENV
  const previousSameSite = process.env.ADMIN_COOKIE_SAME_SITE
  process.env.NODE_ENV = 'test'
  delete process.env.ADMIN_COOKIE_SAME_SITE
  try {
    const options = getAdminCookieOptions({ get: () => 'https://royalyatri.com' })
    assert.equal(options.sameSite, 'none')
    assert.equal(options.secure, true)
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousNodeEnv
    if (previousSameSite === undefined) delete process.env.ADMIN_COOKIE_SAME_SITE
    else process.env.ADMIN_COOKIE_SAME_SITE = previousSameSite
  }
})

test('keeps local HTTP frontend cookies compatible with development', () => {
  const previousNodeEnv = process.env.NODE_ENV
  const previousSameSite = process.env.ADMIN_COOKIE_SAME_SITE
  process.env.NODE_ENV = 'test'
  delete process.env.ADMIN_COOKIE_SAME_SITE
  try {
    const options = getAdminCookieOptions({ get: () => 'http://localhost:5173' })
    assert.equal(options.sameSite, 'lax')
    assert.equal(options.secure, false)
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousNodeEnv
    if (previousSameSite === undefined) delete process.env.ADMIN_COOKIE_SAME_SITE
    else process.env.ADMIN_COOKIE_SAME_SITE = previousSameSite
  }
})

test('rejects bearer tokens and accepts a valid cookie session', async () => {
  const missingResponse = responseMock()
  let nextCalled = false
  const bearerOnlyRequest = requestWith()
  bearerOnlyRequest.get = (name) => name.toLowerCase() === 'authorization' ? 'Bearer token' : undefined
  await requireAdmin(bearerOnlyRequest, missingResponse, () => { nextCalled = true })
  assert.equal(missingResponse.statusCode, 401)
  assert.equal(nextCalled, false)

  const request = requestWith({ token: createToken() })
  const response = responseMock()
  await requireAdmin(request, response, () => { nextCalled = true })
  assert.equal(nextCalled, true)
  assert.equal(request.admin.email, 'admin@example.test')
})

test('blocks cookie-authenticated mutations from an untrusted origin', async () => {
  const response = responseMock()
  let nextCalled = false
  await requireAdmin(
    requestWith({ method: 'POST', token: createToken(), origin: 'https://attacker.example' }),
    response,
    () => { nextCalled = true },
  )
  assert.equal(response.statusCode, 403)
  assert.equal(nextCalled, false)
})

test('accepts cookie-authenticated mutations from the configured frontend origin', async () => {
  const response = responseMock()
  let nextCalled = false
  await requireAdmin(
    requestWith({ method: 'POST', token: createToken(), origin: 'https://admin.example.test' }),
    response,
    () => { nextCalled = true },
  )
  assert.equal(response.statusCode, 200)
  assert.equal(nextCalled, true)
})

test('invalidates sessions after an administrator password reset', async () => {
  const response = responseMock()
  let nextCalled = false
  await requireAdmin(
    requestWith({ token: createToken({ sessionVersion: 1 }) }),
    response,
    () => { nextCalled = true },
  )
  assert.equal(response.statusCode, 401)
  assert.equal(nextCalled, false)
})
