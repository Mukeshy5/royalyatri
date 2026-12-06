const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const { BCRYPT_ROUNDS } = require('./adminAuth')
const AdminUser = require('../models/AdminUser')
const AdminAccountRequest = require('../models/AdminAccountRequest')
const InvoiceTemplate = require('../models/InvoiceTemplate')
const TourPackage = require('../models/TourPackage')
const LocalizedPage = require('../models/LocalizedPage')
const catalogue = require('../tourCatalogue.json')
const invoiceTemplates = require('./invoiceTemplates')

async function seedInitialAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return

  const existingAdmin = await AdminUser.exists({ email })
  if (existingAdmin) return

  await AdminUser.create({
    displayName: process.env.ADMIN_NAME?.trim() || email.split('@')[0],
    email,
    passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
  })
}

async function connectDatabase() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017', {
    dbName: process.env.MONGODB_DATABASE || 'royalyatri',
  })
  await AdminUser.init()
  await AdminAccountRequest.init()
  await InvoiceTemplate.init()
  await TourPackage.init()
  await LocalizedPage.init()
  await seedInitialAdmin()
  await InvoiceTemplate.bulkWrite(invoiceTemplates.map((template) => ({
    updateOne: {
      filter: { systemKey: template.systemKey },
      update: { $setOnInsert: template },
      upsert: true,
    },
  })))
  await TourPackage.bulkWrite(catalogue.map(({ id, ...tour }) => ({
    updateOne: {
      filter: { catalogueId: id },
      update: { $setOnInsert: { catalogueId: id, ...tour } },
      upsert: true,
    },
  })))
  return mongoose.connection
}

module.exports = connectDatabase
