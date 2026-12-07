const express = require('express')
const databaseRequired = require('../middleware/databaseRequired')
const { Hotel, publicFields } = require('../models/Hotel')
const { hotelFilter, parseHotelSearch, stayStages } = require('../services/hotelSearch')

const router = express.Router()
const pageSize = 12

router.get('/', (request, response, next) => {
  response.set('Cache-Control', 'no-store')
  try {
    request.hotelSearch = parseHotelSearch(request.query)
    return next()
  } catch (error) {
    if (error.status !== 400) return next(error)
    return response.status(400).json({ message: error.message })
  }
}, databaseRequired, async (request, response) => {
  const filters = request.hotelSearch
  const match = hotelFilter(filters)
  const skip = (filters.page - 1) * pageSize
  const results = await Hotel.aggregate([
    { $match: match },
    ...(filters.nights ? stayStages(filters, new Date()) : []),
    { $project: { ...publicFields, ...(filters.nights ? { quote: 1 } : {}) } },
    { $sort: filters.sort },
    { $skip: skip },
    { $limit: pageSize + 1 },
  ]).option({ maxTimeMS: 3000 })
  if (!filters.nights) response.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=120')
  return response.json({ data: results.slice(0, pageSize), hasNext: results.length > pageSize && filters.page < 1000, page: filters.page })
})

module.exports = router
