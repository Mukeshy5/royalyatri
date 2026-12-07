const { createHash } = require('node:crypto')
const mongoose = require('mongoose')
const Enquiry = require('../models/Enquiry')
const { Hotel, slug } = require('../models/Hotel')
const { readStay } = require('../services/hotelSearch')
const { readPriceSnapshot } = require('../services/priceSnapshot')
const { baseCurrency, languageCode, supportedCurrencies } = require('../services/internationalSettings')

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

async function attachHotelStay(enquiry, payload) {
  const fields = ['market', 'hotel', 'checkIn', 'checkOut', 'guests', 'rooms']
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
    Object.entries(payload).some(([key, value]) => !fields.includes(key) || typeof value !== 'string' || value.length > 90) ||
    !payload.guests || !payload.rooms || (payload.market && (payload.market.length > 50 || !slug.test(payload.market))) ||
    (payload.hotel && !slug.test(payload.hotel))) {
    throw Object.assign(new Error('Enter valid hotel stay details.'), { status: 400 })
  }
  const { guests, rooms, checkIn, checkOut } = readStay(payload)
  const stay = { guests, rooms, checkIn, checkOut, market: payload.market || undefined }
  if (payload.hotel) {
    const hotel = await Hotel.findOne({ slug: payload.hotel, published: true }).select('market city -_id').lean()
    if (!hotel || (stay.market && stay.market !== hotel.market)) {
      throw Object.assign(new Error('Choose a currently listed hotel or request a stay by destination.'), { status: 400 })
    }
    stay.hotel = payload.hotel
    stay.market = hotel.market
    enquiry.destination = hotel.city
  }
  enquiry.hotelStay = stay
  enquiry.tourists = guests
  const undated = checkIn ? '' : enquiry.message.replace(/\s+/g, ' ')
  const identity = [enquiry.email, stay.hotel ?? stay.market ?? enquiry.destination.toLowerCase(),
    checkIn, checkOut, rooms, guests, undated]
  enquiry.hotelRequestKey = createHash('sha256').update(JSON.stringify(identity)).digest('hex')
}

async function createEnquiry(request, response, next) {
  const body = request.body || {}
  const enquiry = {
    name: cleanString(body.name),
    email: cleanString(body.email).toLowerCase(),
    phone: cleanString(body.phone),
    destination: cleanString(body.destination),
    hotelAddress: cleanString(body.hotelAddress),
    travellingFrom: cleanString(body.travellingFrom),
    tourists: body.tourists === '' || body.tourists == null ? null : Number(body.tourists),
    message: cleanString(body.message),
  }
  const errors = {}
  enquiry.language = typeof body.language === 'string' && languageCode.test(body.language) ? body.language : 'en'
  enquiry.preferredCurrency = supportedCurrencies.includes(body.currency) ? body.currency : baseCurrency
  if (body.priceToken !== undefined) {
    const snapshot = readPriceSnapshot(body.priceToken)
    if (!snapshot || snapshot.catalogueId !== body.catalogueId ||
      snapshot.displayCurrency !== (body.displayCurrency ?? enquiry.preferredCurrency)) {
      return response.status(409).json({ message: 'This indicative price expired. Review the current price and try again.',
        code: 'PRICE_EXPIRED' })
    }
    enquiry.priceSnapshot = snapshot
  } else if (body.catalogueId) {
    return response.status(400).json({ message: 'Review the indicative price before sending your enquiry.', code: 'PRICE_REQUIRED' })
  }

  if (enquiry.name.length < 2 || enquiry.name.length > 80) errors.name = 'Enter a name between 2 and 80 characters.'
  if (enquiry.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) errors.email = 'Enter a valid email address.'
  if (enquiry.phone.length > 24 || (enquiry.phone && !/^[+()\d\s.-]{7,24}$/.test(enquiry.phone))) errors.phone = 'Enter a valid phone number.'
  if (enquiry.destination.length > 100) errors.destination = 'Destination must be 100 characters or fewer.'
  if (enquiry.hotelAddress.length > 300 || (body.hotelAddress !== undefined && enquiry.hotelAddress.length < 5)) {
    errors.hotelAddress = 'Enter a hotel address between 5 and 300 characters.'
  }
  if (body.hotelAddress !== undefined && !enquiry.phone) errors.phone = 'Enter a contact number for this hotel enquiry.'
  if (enquiry.travellingFrom.length > 100) errors.travellingFrom = 'Starting place must be 100 characters or fewer.'
  if (enquiry.tourists !== null && (!Number.isInteger(enquiry.tourists) || enquiry.tourists < 1 || enquiry.tourists > 100)) {
    errors.tourists = 'Enter between 1 and 100 travellers.'
  }
  if (enquiry.message.length < 10 || enquiry.message.length > 2000) errors.message = 'Tell us a little more in 10 to 2,000 characters.'
  if (Object.keys(errors).length) {
    return response.status(400).json({ message: 'Please check the highlighted details.', errors })
  }

  try {
    if (body.hotelStay !== undefined) {
      if (body.catalogueId || body.priceToken) {
        return response.status(400).json({ message: 'Send the hotel and tour requests separately.' })
      }
      await attachHotelStay(enquiry, body.hotelStay)
    }
    const record = await Enquiry.create(enquiry)
    return response.status(201).json({
      message: enquiry.hotelStay ? 'Your hotel enquiry has been received.' : 'Your trip enquiry has been received.',
      ...(enquiry.hotelStay ? {} : { data: { id: record.id } }),
    })
  } catch (error) {
    if (error.status === 400) return response.status(400).json({ message: error.message, code: 'INVALID_HOTEL_STAY' })
    if (error.code === 11000 && error.keyPattern?.hotelRequestKey === 1) {
      return response.json({ message: 'Your hotel enquiry has been received.' })
    }
    return next(error)
  }
}

async function listEnquiries(_request, response, next) {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean()
    return response.json({ data: enquiries })
  } catch (error) {
    return next(error)
  }
}

async function updateEnquiry(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'This enquiry ID is invalid.' })
  }
  const { status, adminNote } = request.body || {}
  const update = {}
  if (status !== undefined) update.status = status
  if (adminNote !== undefined && typeof adminNote === 'string' && adminNote.trim().length <= 1000) {
    update.adminNote = adminNote.trim()
  } else if (adminNote !== undefined) {
    return response.status(400).json({ message: 'Internal notes must be 1,000 characters or fewer.' })
  }
  if (!Object.keys(update).length || (update.status && !['new', 'contacted', 'quoted', 'converted', 'closed'].includes(update.status))) {
    return response.status(400).json({ message: 'Choose a valid enquiry status or note.' })
  }
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(request.params.id, update, { returnDocument: 'after', runValidators: true })
    if (!enquiry) return response.status(404).json({ message: 'Enquiry not found.' })
    return response.json({ data: enquiry })
  } catch (error) {
    return next(error)
  }
}

async function deleteEnquiry(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'This enquiry ID is invalid.' })
  }
  try {
    const enquiry = await Enquiry.findByIdAndDelete(request.params.id)
    if (!enquiry) return response.status(404).json({ message: 'Enquiry not found.' })
    return response.json({ message: 'Enquiry deleted.' })
  } catch (error) {
    return next(error)
  }
}

module.exports = { createEnquiry, deleteEnquiry, listEnquiries, updateEnquiry }
