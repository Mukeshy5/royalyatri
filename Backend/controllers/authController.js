const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const AdminUser = require('../models/AdminUser')

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

async function login(request, response, next) {
  const email = cleanString(request.body?.email).toLowerCase()
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  if (!process.env.JWT_SECRET) {
    return response.status(503).json({ message: 'Admin sign-in is not configured. Set JWT_SECRET in Backend/.env.' })
  }
  if (email.length > 254 || Buffer.byteLength(password, 'utf8') > 72) {
    return response.status(401).json({ message: 'Email or password is incorrect.' })
  }
  try {
    const admin = await AdminUser.findOne({ email }).select('+passwordHash')
    if (!admin || !await bcrypt.compare(password, admin.passwordHash)) {
      return response.status(401).json({ message: 'Email or password is incorrect.' })
    }
    const token = jwt.sign({ role: admin.role, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '8h' })
    return response.json({ data: { token, email: admin.email } })
  } catch (error) {
    return next(error)
  }
}

async function createAdminAccount(request, response, next) {
  const displayName = cleanString(request.body?.displayName)
  const email = cleanString(request.body?.email).toLowerCase()
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  const errors = {}
  if (displayName.length < 2 || displayName.length > 80) errors.displayName = 'Enter a name between 2 and 80 characters.'
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.'
  if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    errors.password = 'Use a password between 12 and 72 UTF-8 bytes.'
  }
  if (Object.keys(errors).length) {
    return response.status(400).json({ message: 'Please check the account details.', errors })
  }

  try {
    const admin = await AdminUser.create({
      displayName,
      email,
      passwordHash: await bcrypt.hash(password, 10),
    })
    return response.status(201).json({
      message: 'Admin account created.',
      data: { id: admin.id, displayName: admin.displayName, email: admin.email },
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = { createAdminAccount, login }
