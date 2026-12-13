require('dotenv').config({ quiet: true })
const { rename, writeFile } = require('node:fs/promises')
const { resolve } = require('node:path')
const mongoose = require('mongoose')
const getMongoUri = require('../config/mongoUri')
const { seedTourismPages, getTourismPublication } = require('../tourism/publication')

async function main() {
  const [, , command, file] = process.argv
  if (command !== 'export' || !file) throw new Error('Usage: npm run tourism:export -- <publication-file>')
  await mongoose.connect(getMongoUri(), { dbName: process.env.MONGODB_DATABASE || 'royalyatri' })
  await seedTourismPages()
  const snapshot = await getTourismPublication()
  const target = resolve(file)
  const temporary = target + '.' + process.pid + '.tmp'
  await writeFile(temporary, JSON.stringify(snapshot, null, 2) + '\n')
  await rename(temporary, target)
  console.log('Exported ' + snapshot.pages.length + ' published tourism pages.')
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
}).finally(() => mongoose.disconnect())
