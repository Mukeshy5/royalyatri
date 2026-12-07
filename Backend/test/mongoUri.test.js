const assert = require('node:assert/strict')
const test = require('node:test')
const getMongoUri = require('../config/mongoUri')

test('requires an explicit MongoDB URI instead of falling back to localhost', () => {
  const previous = process.env.MONGODB_URI
  try {
    delete process.env.MONGODB_URI
    assert.throws(getMongoUri, /MONGODB_URI is required/)
    process.env.MONGODB_URI = 'mongodb+srv://test-user:test-password@cluster.example.mongodb.net/'
    assert.equal(getMongoUri(), process.env.MONGODB_URI)
  } finally {
    if (previous === undefined) delete process.env.MONGODB_URI
    else process.env.MONGODB_URI = previous
  }
})
