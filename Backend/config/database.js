const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const { BCRYPT_ROUNDS } = require('./adminAuth')
const AdminUser = require('../models/AdminUser')
const AdminAccountRequest = require('../models/AdminAccountRequest')
const InvoiceTemplate = require('../models/InvoiceTemplate')
const Invoice = require('../models/Invoice')
const TourPackage = require('../models/TourPackage')
const LocalizedPage = require('../models/LocalizedPage')
const { Hotel } = require('../models/Hotel')
const Enquiry = require('../models/Enquiry')
const Agent = require('../models/Agent')
const NotebookEntry = require('../models/NotebookEntry')
const getMongoUri = require('./mongoUri')
const catalogue = require('../tourCatalogue.json')
const hotels = require('../hotelDirectory.json')
const invoiceTemplates = require('./invoiceTemplates')
const { seedTourismPages } = require('../tourism/publication')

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
  await mongoose.connect(getMongoUri(), {
    dbName: process.env.MONGODB_DATABASE || 'royalyatri',
  })
  await AdminUser.init()
  await AdminAccountRequest.init()
  await InvoiceTemplate.init()
  await Invoice.init()
  await TourPackage.init()
  await LocalizedPage.init()
  await Hotel.init()
  await Enquiry.init()
  await Promise.all([Agent.init(), NotebookEntry.init()])
  await seedTourismPages()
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
  await Hotel.bulkWrite(hotels.map((hotel) => ({
    updateOne: { filter: { slug: hotel.slug }, update: { $setOnInsert: hotel }, upsert: true },
  })))
  return mongoose.connection
}

module.exports = connectDatabase
