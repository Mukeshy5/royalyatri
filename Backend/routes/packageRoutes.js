const express = require('express')
const databaseRequired = require('../middleware/databaseRequired')
const { listPackages } = require('../controllers/packageController')

const router = express.Router()

router.get('/', databaseRequired, listPackages)

module.exports = router
