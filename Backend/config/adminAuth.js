const ADMIN_SESSION_COOKIE = 'royalyatri-admin-session'
const ADMIN_SESSION_TTL_SECONDS = 60 * 60
const JWT_ISSUER = 'royalyatri-api'
const JWT_AUDIENCE = 'royalyatri-admin'
const BCRYPT_ROUNDS = 12

function isSecureJwtSecret(secret = process.env.JWT_SECRET) {
  return typeof secret === 'string' &&
    Buffer.byteLength(secret, 'utf8') >= 32 &&
    !/^(replace|change|example)[-_ ]/i.test(secret)
}

function getAdminCookieOptions(request) {
  const origin = request?.get('origin')
  const secureOrigin = typeof origin === 'string' && new URL(origin).protocol === 'https:'
  const defaultSameSite = process.env.NODE_ENV === 'production' || secureOrigin ? 'none' : 'lax'
  const sameSite = (process.env.ADMIN_COOKIE_SAME_SITE || defaultSameSite).toLowerCase()
  if (!['strict', 'lax', 'none'].includes(sameSite)) {
    throw new Error('ADMIN_COOKIE_SAME_SITE must be strict, lax, or none.')
  }
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' || secureOrigin || sameSite === 'none',
    sameSite,
    path: '/api/admin',
    maxAge: ADMIN_SESSION_TTL_SECONDS * 1000,
  }
}

function validateAuthConfiguration() {
  if (!isSecureJwtSecret()) {
    throw new Error('JWT_SECRET must be a private random value of at least 32 bytes.')
  }

  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (email && password &&
    (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72 ||
      /^(replace|change|example)[-_ ]/i.test(password))) {
    throw new Error('ADMIN_PASSWORD must be unique, non-placeholder, at least 12 characters, and no more than 72 UTF-8 bytes.')
  }

  getAdminCookieOptions()
}

module.exports = {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  BCRYPT_ROUNDS,
  JWT_AUDIENCE,
  JWT_ISSUER,
  getAdminCookieOptions,
  isSecureJwtSecret,
  validateAuthConfiguration,
}
