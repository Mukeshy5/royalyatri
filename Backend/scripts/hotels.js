require('dotenv').config({ quiet: true })
const { readFile, writeFile } = require('node:fs/promises')
const mongoose = require('mongoose')
const getMongoUri = require('../config/mongoUri')
const { Hotel, publicFields } = require('../models/Hotel')

async function importHotels(file) {
  const records = JSON.parse(await readFile(file, 'utf8'))
  if (!Array.isArray(records) || !records.length) throw new Error('Supply a JSON array of hotel records.')
  const changes = []
  const seen = new Set()
  for (const record of records) {
    const keys = [...Object.keys(publicFields).filter((key) => key !== '_id'), 'published', 'inventory']
    if (!record || Object.keys(record).some((key) => !keys.includes(key))) throw new Error('A hotel contains an unknown field.')
    if (typeof record.published !== 'boolean') throw new Error('Each hotel must set published to true or false.')
    const hotel = new Hotel(record)
    await hotel.validate()
    if (seen.has(hotel.slug)) throw new Error('Duplicate hotel slug: ' + hotel.slug)
    seen.add(hotel.slug)
    const values = hotel.toObject()
    const changesForHotel = Object.fromEntries(Object.keys(record).map((key) => [key, values[key]]))
    changes.push({ updateOne: {
      filter: { slug: hotel.slug },
      update: { $set: changesForHotel },
      upsert: true,
    } })
  }
  await Hotel.bulkWrite(changes)
  console.log('Imported ' + records.length + ' hotel records.')
}

async function main() {
  const [, , command, file] = process.argv
  if (!['import', 'export'].includes(command) || !file) throw new Error('Usage: node scripts/hotels.js <import|export> <file>')
  await mongoose.connect(getMongoUri(), {
    dbName: process.env.MONGODB_DATABASE || 'royalyatri',
  })
  await Hotel.init()
  if (command === 'import') return importHotels(file)
  const hotels = await Hotel.find({ published: true }).select(publicFields).sort({ slug: 1 }).lean()
  await writeFile(file, JSON.stringify(hotels, null, 2) + '\n')
  console.log('Exported ' + hotels.length + ' published hotel records.')
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
}).finally(() => mongoose.disconnect())
