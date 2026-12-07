const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  BCRYPT_ROUNDS,
  JWT_AUDIENCE,
  JWT_ISSUER,
  getAdminCookieOptions,
  isSecureJwtSecret,
} = require('../config/adminAuth')
const AdminAccountRequest = require('../models/AdminAccountRequest')
const AdminUser = require('../models/AdminUser')

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('not-a-real-admin-password', BCRYPT_ROUNDS)

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

async function login(request, response, next) {
  const email = cleanString(request.body?.email).toLowerCase()
  const password = typeof request.body?.password === 'string' ? request.body.password : ''
  if (!isSecureJwtSecret()) {
    return response.status(503).json({
      message: 'Admin sign-in is not configured. Set a private JWT_SECRET of at least 32 random bytes.',
    })
  }
  if (email.length > 254 || Buffer.byteLength(password, 'utf8') > 72) {
    return response.status(401).json({ message: 'Email or password is incorrect.' })
  }
  try {
    const admin = await AdminUser.findOne({ email }).select('+passwordHash')
    const passwordMatches = await bcrypt.compare(password, admin?.passwordHash || DUMMY_PASSWORD_HASH)
    if (!admin || !passwordMatches) {
      return response.status(401).json({ message: 'Email or password is incorrect.' })
    }
    if (bcrypt.getRounds(admin.passwordHash) < BCRYPT_ROUNDS) {
      admin.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
      await admin.save()
    }
    const token = jwt.sign(
      { role: admin.role, email: admin.email, sessionVersion: admin.sessionVersion },
      process.env.JWT_SECRET,
      {
        algorithm: 'HS256',
        audience: JWT_AUDIENCE,
        expiresIn: ADMIN_SESSION_TTL_SECONDS,
        issuer: JWT_ISSUER,
        subject: String(admin._id),
      },
    )
    response.cookie(ADMIN_SESSION_COOKIE, token, getAdminCookieOptions(request))
    return response.json({ data: { id: String(admin._id), email: admin.email } })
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
      passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
    })
    return response.status(201).json({
      message: 'Admin account created.',
      data: { id: admin.id, displayName: admin.displayName, email: admin.email },
    })
  } catch (error) {
    return next(error)
  }
}

async function requestAdminAccount(request, response, next) {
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
    if (await AdminUser.exists({ email })) {
      return response.status(409).json({ message: 'An admin account already exists for this email.' })
    }
    if (await AdminAccountRequest.exists({ email, status: 'pending' })) {
      return response.status(409).json({ message: 'An account request for this email is already awaiting review.' })
    }
    const accountRequest = await AdminAccountRequest.create({
      displayName,
      email,
      passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
    })
    return response.status(201).json({
      message: 'Account request submitted. An administrator must approve it before you can sign in.',
      data: { id: String(accountRequest._id), email: accountRequest.email, status: accountRequest.status },
    })
  } catch (error) {
    return next(error)
  }
}

async function listAdminAccounts(_request, response, next) {
  try {
    const accounts = await AdminUser.find()
      .select('displayName email createdAt')
      .sort({ createdAt: 1 })
      .lean()
    return response.json({ data: accounts.map((account) => ({
      id: String(account._id),
      displayName: account.displayName,
      email: account.email,
      createdAt: account.createdAt,
    })) })
  } catch (error) {
    return next(error)
  }
}

async function listAdminAccountRequests(_request, response, next) {
  try {
    const requests = await AdminAccountRequest.find()
      .select('displayName email status createdAt reviewedAt reviewedBy')
      .sort({ createdAt: -1 })
      .lean()
    return response.json({ data: requests.map((accountRequest) => ({
      id: String(accountRequest._id),
      displayName: accountRequest.displayName,
      email: accountRequest.email,
      status: accountRequest.status,
      createdAt: accountRequest.createdAt,
      reviewedAt: accountRequest.reviewedAt,
      reviewedBy: accountRequest.reviewedBy ? String(accountRequest.reviewedBy) : null,
    })) })
  } catch (error) {
    return next(error)
  }
}

async function reviewAdminAccountRequest(request, response, next) {
  const { id } = request.params
  const decision = request.body?.decision
  if (!mongoose.isValidObjectId(id)) {
    return response.status(400).json({ message: 'The account request ID is invalid.' })
  }
  if (!['approve', 'reject'].includes(decision)) {
    return response.status(400).json({ message: 'Choose approve or reject for this account request.' })
  }

  try {
    const accountRequest = await AdminAccountRequest.findById(id).select('+passwordHash')
    if (!accountRequest) return response.status(404).json({ message: 'The account request was not found.' })
    if (accountRequest.status !== 'pending') {
      return response.status(409).json({ message: 'This account request has already been reviewed.' })
    }

    if (decision === 'reject') {
      const rejected = await AdminAccountRequest.findOneAndUpdate(
        { _id: id, status: 'pending' },
        { $set: { status: 'rejected', passwordHash: '', reviewedBy: request.admin.id, reviewedAt: new Date() } },
        { new: true, runValidators: true },
      )
      if (!rejected) return response.status(409).json({ message: 'This account request has already been reviewed.' })
      return response.json({ message: 'Account request rejected.' })
    }

    if (await AdminUser.exists({ email: accountRequest.email })) {
      return response.status(409).json({ message: 'An admin account already exists for this email.' })
    }
    const admin = await AdminUser.create({
      displayName: accountRequest.displayName,
      email: accountRequest.email,
      passwordHash: accountRequest.passwordHash,
    })
    const approved = await AdminAccountRequest.findOneAndUpdate(
      { _id: id, status: 'pending' },
      { $set: { status: 'approved', passwordHash: '', reviewedBy: request.admin.id, reviewedAt: new Date() } },
      { new: true, runValidators: true },
    )
    if (!approved) {
      await AdminUser.deleteOne({ _id: admin._id })
      return response.status(409).json({ message: 'This account request has already been reviewed.' })
    }
    return response.json({
      message: 'Account request approved.',
      data: { id: String(admin._id), displayName: admin.displayName, email: admin.email },
    })
  } catch (error) {
    return next(error)
  }
}

async function updateAdminAccount(request, response, next) {
  const { id } = request.params
  if (!mongoose.isValidObjectId(id)) {
    return response.status(400).json({ message: 'The admin account ID is invalid.' })
  }

  const body = request.body || {}
  const updates = {}
  const errors = {}
  if (Object.hasOwn(body, 'displayName')) {
    updates.displayName = cleanString(body.displayName)
    if (updates.displayName.length < 2 || updates.displayName.length > 80) {
      errors.displayName = 'Enter a name between 2 and 80 characters.'
    }
  }
  if (Object.hasOwn(body, 'email')) {
    updates.email = cleanString(body.email).toLowerCase()
    if (updates.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
      errors.email = 'Enter a valid email address.'
    }
  }
  const password = typeof body.password === 'string' ? body.password : ''
  if (password && (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72)) {
    errors.password = 'Use a password between 12 and 72 UTF-8 bytes.'
  }
  if (Object.keys(errors).length) {
    return response.status(400).json({ message: 'Please check the account details.', errors })
  }
  if (!Object.keys(updates).length && !password) {
    return response.status(400).json({ message: 'At least one account field must be updated.' })
  }

  try {
    const admin = await AdminUser.findById(id).select('+passwordHash')
    if (!admin) return response.status(404).json({ message: 'The admin account was not found.' })

    if (updates.displayName !== undefined) admin.displayName = updates.displayName
    if (updates.email !== undefined) admin.email = updates.email
    if (password) {
      admin.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
      admin.sessionVersion += 1
    }
    await admin.save()
    return response.json({
      message: 'Admin account updated.',
      data: { id: String(admin._id), displayName: admin.displayName, email: admin.email },
    })
  } catch (error) {
    return next(error)
  }
}

async function deleteAdminAccount(request, response, next) {
  const { id } = request.params
  if (!mongoose.isValidObjectId(id)) {
    return response.status(400).json({ message: 'The admin account ID is invalid.' })
  }
  if (id === request.admin.id) {
    return response.status(409).json({ message: 'You cannot delete the admin account you are signed in with.' })
  }

  try {
    const admin = await AdminUser.findById(id)
    if (!admin) return response.status(404).json({ message: 'The admin account was not found.' })
    const accountCount = await AdminUser.countDocuments({ role: 'admin' })
    if (accountCount <= 1) {
      return response.status(409).json({ message: 'The last admin account cannot be deleted.' })
    }
    await AdminUser.deleteOne({ _id: id })
    return response.status(204).end()
  } catch (error) {
    return next(error)
  }
}

function logout(request, response) {
  const { maxAge: _maxAge, ...cookieOptions } = getAdminCookieOptions(request)
  response.clearCookie(ADMIN_SESSION_COOKIE, cookieOptions)
  return response.status(204).end()
}

function session(request, response) {
  return response.json({ data: { id: request.admin.id, email: request.admin.email } })
}

module.exports = {
  createAdminAccount,
  deleteAdminAccount,
  listAdminAccounts,
  listAdminAccountRequests,
  login,
  logout,
  requestAdminAccount,
  reviewAdminAccountRequest,
  session,
  updateAdminAccount,
}
