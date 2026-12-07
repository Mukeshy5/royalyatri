const { amenities, categories, isDay, slug } = require('../models/Hotel')

const dayInMs = 86_400_000
const searchFields = new Set(['market', 'location', 'checkIn', 'checkOut', 'guests', 'rooms',
  'category', 'stars', 'amenities', 'minPrice', 'maxPrice', 'sort', 'page'])
const sortOrders = {
  name: { name: 1, slug: 1 },
  rating: { 'rating.score': -1, 'rating.count': -1, name: 1, slug: 1 },
  'price-asc': { 'quote.nightlyPriceInr': 1, name: 1, slug: 1 },
  'price-desc': { 'quote.nightlyPriceInr': -1, name: 1, slug: 1 },
}
const indiaDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' })

function invalid(message) {
  throw Object.assign(new Error(message), { status: 400 })
}

function integer(value, minimum, maximum, label) {
  if (!/^\d{1,7}$/.test(String(value)) || Number(value) < minimum || Number(value) > maximum) {
    invalid(`Enter ${label} between ${minimum} and ${maximum}.`)
  }
  return Number(value)
}

function readStay({ checkIn = '', checkOut = '', guests = '2', rooms = '1' }, now = new Date()) {
  const guestCount = integer(guests, 1, 100, 'a guest count')
  const roomCount = integer(rooms, 1, 30, 'a room count')
  if (roomCount > guestCount) invalid('Choose at least one guest per room.')
  const occupancy = { guests: guestCount, rooms: roomCount }
  if (!checkIn && !checkOut) return occupancy
  if (!isDay(checkIn) || !isDay(checkOut)) invalid('Enter both check-in and check-out dates.')
  const today = indiaDate.format(now)
  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / dayInMs
  if (checkIn < today || nights < 1 || nights > 30 || Date.parse(checkOut) - Date.parse(today) > 365 * dayInMs) {
    invalid('Choose a stay from 1 to 30 nights within the next 365 days.')
  }
  return { ...occupancy, checkIn, checkOut, nights }
}

function parseHotelSearch(query, now) {
  if (Object.entries(query).some(([key, value]) => !searchFields.has(key) || typeof value !== 'string' || value.length > 150)) {
    invalid('One or more search filters are invalid.')
  }
  const { market, category, stars, amenities: features, minPrice, maxPrice, sort = 'name', page = '1' } = query
  const location = query.location?.trim()
  const stay = readStay(query, now)
  if (market && (market.length > 50 || !slug.test(market))) invalid('Choose a valid destination.')
  if (category && !categories.includes(category)) invalid('Choose a valid hotel category.')
  if (!Object.hasOwn(sortOrders, sort)) invalid('Choose a valid sort order.')
  const selectedAmenities = features ? [...new Set(features.split(','))] : []
  if (selectedAmenities.some((feature) => !amenities.includes(feature))) invalid('Choose valid amenities.')
  const minimum = minPrice ? integer(minPrice, 0, 1_000_000, 'a minimum nightly price') : 0
  const maximum = maxPrice ? integer(maxPrice, 1, 1_000_000, 'a maximum nightly price') : 1_000_000
  if (minimum > maximum) invalid('The minimum price must be lower than or equal to the maximum price.')
  if (!stay.nights && (minPrice || maxPrice || sort.startsWith('price'))) invalid('Enter travel dates to compare prices.')
  return {
    ...stay, market, category, location, stars: stars ? integer(stars, 1, 5, 'a star classification') : undefined,
    selectedAmenities, minimum, maximum, sort: sortOrders[sort], page: integer(page, 1, 1000, 'a page number'),
  }
}

function hotelFilter({ market, category, stars, location, selectedAmenities }, now = new Date()) {
  const filter = { published: true }
  if (market) filter.market = market
  if (category) filter.categories = category
  if (stars) {
    filter['classification.stars'] = stars
    filter.$and = [{ $or: [
      { 'classification.validThrough': { $exists: false } },
      { 'classification.validThrough': { $gte: indiaDate.format(now) } },
    ] }]
  }
  if (selectedAmenities.length) filter.amenities = { $all: selectedAmenities }
  if (location) {
    const match = new RegExp(location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    filter.$or = ['locality', 'city', 'region', 'name'].map((field) => ({ [field]: match }))
  }
  return filter
}

function stayStages(stay, now) {
  const plans = {
    $filter: {
      input: { $ifNull: ['$inventory', []] }, as: 'plan',
      cond: { $and: [
        { $gt: ['$$plan.validUntil', now] },
        { $gte: ['$$plan.guestsPerRoom', Math.ceil(stay.guests / stay.rooms)] },
      ] },
    },
  }
  const pricedNights = {
    $filter: {
      input: '$$plan.nights', as: 'night',
      cond: { $and: [
        { $gte: ['$$night.date', stay.checkIn] }, { $lt: ['$$night.date', stay.checkOut] },
        { $gte: ['$$night.rooms', stay.rooms] },
      ] },
    },
  }
  const candidates = {
    $map: {
      input: plans, as: 'plan',
      in: { $let: { vars: { nights: pricedNights }, in: {
        roomType: '$$plan.name', nightCount: { $size: '$$nights' },
        nightlyPriceInr: { $avg: '$$nights.priceInr' },
        totalPriceInr: { $multiply: [stay.rooms, { $sum: '$$nights.priceInr' }] },
      } } },
    },
  }

  return [
    { $addFields: { quote: { $first: { $sortArray: {
      input: { $filter: { input: candidates, as: 'quote', cond: { $and: [
        { $eq: ['$$quote.nightCount', stay.nights] },
        { $gte: ['$$quote.nightlyPriceInr', stay.minimum] },
        { $lte: ['$$quote.nightlyPriceInr', stay.maximum] },
      ] } } },
      sortBy: { nightlyPriceInr: 1, roomType: 1 },
    } } } } },
    { $match: { 'quote.nightlyPriceInr': { $exists: true } } },
  ]
}

module.exports = { hotelFilter, parseHotelSearch, readStay, stayStages }
