const compression = require('compression')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const express = require('express')
const rateLimit = require('express-rate-limit')
const helmet = require('helmet')
const mongoose = require('mongoose')
const adminRoutes = require('./routes/adminRoutes')
const enquiryRoutes = require('./routes/enquiryRoutes')
const packageRoutes = require('./routes/packageRoutes')
const internationalRoutes = require('./routes/internationalRoutes')
const hotelRoutes = require('./routes/hotelRoutes')
const errorHandler = require('./middleware/errorHandler')

const app = express()
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.disable('x-powered-by')
app.use(helmet())
app.use(compression())
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('Origin is not allowed by CORS'))
  },
}))
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
}))

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'royalyatra-api',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})
app.use('/api/packages', packageRoutes)
app.use('/api/international', internationalRoutes)
app.use('/api/hotels', hotelRoutes)
app.use('/api/enquiries', enquiryRoutes)
app.use('/api/admin', adminRoutes)

app.use((_request, response) => {
  response.status(404).json({ message: 'The requested API route was not found.' })
})
app.use(errorHandler)

module.exports = app
