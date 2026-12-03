const jwt = require('jsonwebtoken')

function requireAdmin(request, response, next) {
  const authorization = request.get('authorization') || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  if (!token || !process.env.JWT_SECRET) {
    return response.status(401).json({ message: 'Please sign in to manage the admin panel.' })
  }
  try {
    const admin = jwt.verify(token, process.env.JWT_SECRET)
    if (admin.role !== 'admin') {
      return response.status(403).json({ message: 'An admin account is required.' })
    }
    request.admin = admin
    return next()
  } catch {
    return response.status(401).json({ message: 'Your admin session has expired. Please sign in again.' })
  }
}

module.exports = requireAdmin
