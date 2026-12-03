const mongoose = require('mongoose')

function databaseRequired(_request, response, next) {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ message: 'The database is not connected. Please try again shortly.' })
  }
  return next()
}

module.exports = databaseRequired
