function getMongoUri() {
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) throw new Error('MONGODB_URI is required. Set the Atlas connection string in Backend/.env.')
  return uri
}

module.exports = getMongoUri
