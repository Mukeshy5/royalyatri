const express = require('express')
const rateLimit = require('express-rate-limit')
const databaseRequired = require('../middleware/databaseRequired')
const { createEnquiry } = require('../controllers/enquiryController')

const router = express.Router()

router.post('/', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
}), databaseRequired, createEnquiry)

module.exports = router
