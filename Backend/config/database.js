const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const AdminUser = require('../models/AdminUser')
const TourPackage = require('../models/TourPackage')
const catalogue = require('../tourCatalogue.json')

async function seedInitialAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return

  const existingAdmin = await AdminUser.exists({ email })
  if (existingAdmin) return

  await AdminUser.create({
    displayName: process.env.ADMIN_NAME?.trim() || email.split('@')[0],
    email,
    passwordHash: await bcrypt.hash(password, 10),
  })
}

async function connectDatabase() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017', {
    dbName: process.env.MONGODB_DATABASE || 'royalyatri',
  })
  await AdminUser.init()
  await TourPackage.init()
  await seedInitialAdmin()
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
