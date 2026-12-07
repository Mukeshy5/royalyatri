require('dotenv').config()
const connectDatabase = require('./config/database')
const { validateAuthConfiguration } = require('./config/adminAuth')
const app = require('./app')

const port = Number(process.env.PORT) || 5000

async function startServer() {
  validateAuthConfiguration()
  const connection = await connectDatabase()
  console.log(`MongoDB connected to database "${connection.name}".`)
  app.listen(port, () => {
    console.log(`Royal Yatra API listening on port ${port}`)
  })
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Could not connect to MongoDB:', error.message)
    process.exitCode = 1
  })
}

module.exports = app
