const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { once } = require('node:events')
const test = require('node:test')
const mongoose = require('mongoose')
const app = require('../app')
const connectDatabase = require('../config/database')
const Enquiry = require('../models/Enquiry')
const { Hotel } = require('../models/Hotel')
const { createEnquiry } = require('../controllers/enquiryController')
const directory = require('../hotelDirectory.json')
const { hotelFilter, parseHotelSearch, readStay } = require('../services/hotelSearch')

test('checks the hotel search input and treats location as literal text', () => {
  const now = new Date('2026-12-06T20:00:00Z')
  assert.throws(() => readStay({ checkIn: '2026-12-06', checkOut: '2026-12-08' }, now), /next 365 days/)
  assert.throws(() => readStay({ checkIn: '2027-02-29', checkOut: '2027-03-01' }, now), /both/)
  assert.throws(() => readStay({ guests: '1', rooms: '2' }), /one guest per room/)
  assert.throws(() => parseHotelSearch({ category: ['budget', 'luxury'] }), /invalid/)
  assert.throws(() => parseHotelSearch({ sort: 'price-asc' }), /travel dates/)
  const result = parseHotelSearch({
    checkIn: '2026-12-07', checkOut: '2026-12-09', guests: '4', rooms: '2', amenities: 'wifi,wifi,pool', location: '.*',
  }, now)
  assert.equal(result.nights, 2)
  assert.deepEqual(result.selectedAmenities, ['wifi', 'pool'])
  assert.equal(hotelFilter(result).$or[0].locality.test('Aerocity'), false)
})

test('validates seeded properties and rejects duplicate nights within a room plan', async () => {
  for (const listing of directory) {
    await new Hotel(listing).validate()
    assert.equal(listing.inventory, undefined)
    assert.equal(listing.rating, undefined)
  }
  const identicalNight = { date: '2027-02-08', rooms: 1, priceInr: 1000 }
  const hotel = new Hotel({ ...directory[0], inventory: [{
    name: 'Test room', guestsPerRoom: 2, validUntil: new Date(),
    nights: [identicalNight, identicalNight],
  }] })
  await assert.rejects(hotel.validate(), { name: 'ValidationError' })
})

test('requires a valid hotel address and contact number for hotel address enquiries', async () => {
  const response = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this },
    json(body) { this.body = body; return this },
  }
  await createEnquiry({ body: {
    name: 'Hotel Guest',
    email: 'hotel@example.test',
    phone: '+91 9876543210',
    destination: 'Hotel booking',
    hotelAddress: 'x'.repeat(301),
    message: 'Hotel booking enquiry.',
  } }, response, (error) => { throw error })
  assert.equal(response.statusCode, 400)
  assert.match(response.body.errors.hotelAddress, /5 and 300 characters/)

  const missingPhone = { ...response, statusCode: 200, body: null }
  await createEnquiry({ body: {
    name: 'Hotel Guest',
    email: 'hotel@example.test',
    destination: 'Hotel booking',
    hotelAddress: '12 Example Road, Jaipur',
    message: 'Hotel booking enquiry.',
  } }, missingPhone, (error) => { throw error })
  assert.equal(missingPhone.statusCode, 400)
  assert.match(missingPhone.body.errors.phone, /contact number/)
})

test('hotel API searches stored catalogue and full stays, and deduplicates concurrent requests', {
  skip: !process.env.HOTEL_TEST_MONGO_URI,
}, async (t) => {
  process.env.MONGODB_URI = process.env.HOTEL_TEST_MONGO_URI
  process.env.MONGODB_DATABASE = 'royalyatri_hotel_test_' + randomUUID().slice(0, 8)
  await connectDatabase()
  t.after(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port + '/api'
  const search = async (filters) => {
    const response = await fetch(base + '/hotels?' + new URLSearchParams(filters))
    return { status: response.status, cache: response.headers.get('cache-control'), ...await response.json() }
  }

  const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10)
  await Hotel.updateOne({ slug: 'itc-grand-goa' }, { 'classification.validThrough': day(5) })
  const browse = await search({ market: 'goa', stars: '5', amenities: 'pool,spa', location: 'Arossim' })
  assert.equal(browse.status, 200)
  assert.match(browse.cache, /max-age=/)
  assert.deepEqual(browse.data.map(({ slug }) => slug), ['itc-grand-goa'])
  assert.equal(browse.data[0].inventory, undefined)
  assert.equal((await search({ 'market[$ne]': 'goa' })).status, 400)
  assert.equal((await search({})).hasNext, true)

  const validUntil = new Date(Date.now() + 3_600_000)
  const nights = [{ date: day(3), rooms: 3, priceInr: 3000 }, { date: day(4), rooms: 2, priceInr: 5000 }]
  const plan = { name: 'Test room', guestsPerRoom: 2, validUntil, nights }
  await Hotel.updateOne({ slug: 'ginger-jaipur' }, { inventory: [
    { ...plan, name: 'Unavailable cheap room', nights: [nights[0]] }, plan,
  ] }, { runValidators: true })
  await Hotel.updateOne({ slug: 'jai-mahal-palace' }, { inventory: [
    { ...plan, name: 'Expired cheap room', validUntil: new Date(0) },
    { ...plan, nights: nights.map((night) => ({ ...night, priceInr: night.priceInr + 2000 })) },
  ], rating: { score: 4.6, count: 8, source: 'Test source', url: 'https://example.test/' } }, { runValidators: true })

  const stay = { market: 'jaipur', checkIn: day(3), checkOut: day(5), guests: '4', rooms: '2' }
  const matches = await search({ ...stay, sort: 'price-asc' })
  assert.equal(matches.cache, 'no-store')
  assert.deepEqual(matches.data.map(({ slug }) => slug), ['ginger-jaipur', 'jai-mahal-palace'])
  assert.deepEqual(matches.data[0].quote, { roomType: 'Test room', nightCount: 2, nightlyPriceInr: 4000, totalPriceInr: 16000 })
  assert.equal((await search({ ...stay, sort: 'rating' })).data[0].slug, 'jai-mahal-palace')
  assert.equal((await search({ ...stay, maxPrice: '5000' })).data.length, 1)
  assert.equal((await search({ ...stay, rooms: '3' })).data.length, 0)
  assert.equal((await search({ ...stay, guests: '5' })).data.length, 0)
  assert.equal((await search({ ...stay, market: 'agra' })).data.length, 0)

  const enquiry = {
    name: 'Test Traveller', email: 'qa@example.test', destination: 'Jaipur', message: 'Please confirm the rooms and the final rate.',
    hotelStay: { ...stay, hotel: 'ginger-jaipur' },
  }
  const send = (payload) => fetch(base + '/enquiries', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  })
  const responses = await Promise.all([send(enquiry), send(enquiry)])
  assert.deepEqual(responses.map(({ status }) => status).sort(), [200, 201])
  assert.equal((await responses[0].json()).message, 'Your hotel enquiry has been received.')
  assert.equal(await Enquiry.countDocuments({ email: enquiry.email }), 1)
  assert.equal((await Enquiry.findOne({ email: enquiry.email })).hotelStay.rooms, 2)
  assert.equal((await send({ ...enquiry, hotelStay: { ...enquiry.hotelStay, market: 'delhi' } })).status, 400)

  const addressEnquiry = {
    name: 'Hotel Guest', email: 'hotel@example.test', phone: '+91 9876543210', destination: 'Hotel booking',
    hotelAddress: 'The Grand Hotel, 12 Example Road, Jaipur, Rajasthan 302001',
    message: 'Hotel booking enquiry for: The Grand Hotel, Jaipur',
  }
  assert.equal((await send(addressEnquiry)).status, 201)
  const savedAddressEnquiry = await Enquiry.findOne({ email: addressEnquiry.email })
  assert.equal(savedAddressEnquiry.hotelAddress, addressEnquiry.hotelAddress)
})
