function errorHandler(error, _request, response, _next) {
  if (error.message === 'Origin is not allowed by CORS') {
    return response.status(403).json({ message: 'This origin is not allowed to access the API.' })
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ message: 'Request body must be valid JSON.' })
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ message: 'Please check the submitted details.' })
  }
  if (error.code === 11000) {
    return response.status(409).json({ message: 'An account or record with the same unique value already exists.' })
  }
  console.error('API request failed:', error.message)
  return response.status(500).json({ message: 'The server could not complete the request.' })
}

module.exports = errorHandler
