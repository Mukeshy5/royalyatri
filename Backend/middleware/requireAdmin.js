const jwt = require('jsonwebtoken')
const AdminUser = require('../models/AdminUser')
const {
  ADMIN_SESSION_COOKIE,
  JWT_AUDIENCE,
  JWT_ISSUER,
  isSecureJwtSecret,
} = require('../config/adminAuth')

function requireTrustedOrigin(request, response, next) {
  const origin = request.get('origin')
  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  if (!origin || !allowedOrigins.includes(origin)) {
    return response.status(403).json({ message: 'This origin is not allowed to perform admin actions.' })
  }
  return next()
}

async function requireAdmin(request, response, next) {
  const token = request.cookies?.[ADMIN_SESSION_COOKIE] || ''
  if (!token || !isSecureJwtSecret()) {
    return response.status(401).json({ message: 'Please sign in to manage the admin panel.' })
  }
  let claims
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      audience: JWT_AUDIENCE,
      issuer: JWT_ISSUER,
    })
  } catch {
    return response.status(401).json({ message: 'Your admin session has expired. Please sign in again.' })
  }
  if (claims.role !== 'admin' || !claims.sub) {
    return response.status(403).json({ message: 'An admin account is required.' })
  }

  try {
    const account = await AdminUser.findById(claims.sub).select('email role sessionVersion')
    if (!account || account.role !== 'admin' || claims.sessionVersion !== account.sessionVersion) {
      return response.status(401).json({ message: 'Your admin session has expired. Please sign in again.' })
    }
    request.admin = { id: String(account._id), role: account.role, email: account.email }
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      return requireTrustedOrigin(request, response, next)
    }
    return next()
  } catch (error) {
    return next(error)
  }
}

module.exports = requireAdmin
module.exports.requireTrustedOrigin = requireTrustedOrigin
