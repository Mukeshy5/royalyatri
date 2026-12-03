const express = require('express')
const rateLimit = require('express-rate-limit')
const databaseRequired = require('../middleware/databaseRequired')
const requireAdmin = require('../middleware/requireAdmin')
const { createAdminAccount, login } = require('../controllers/authController')
const {
  createInvoice, deleteInvoice, listInvoices, updateInvoice,
} = require('../controllers/invoiceController')
const {
  deleteEnquiry, listEnquiries, updateEnquiry,
} = require('../controllers/enquiryController')

const router = express.Router()

router.post('/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
}), login)
router.post('/accounts', requireAdmin, databaseRequired, createAdminAccount)

router.get('/enquiries', requireAdmin, databaseRequired, listEnquiries)
router.patch('/enquiries/:id', requireAdmin, databaseRequired, updateEnquiry)
router.delete('/enquiries/:id', requireAdmin, databaseRequired, deleteEnquiry)

router.get('/invoices', requireAdmin, databaseRequired, listInvoices)
router.post('/invoices', requireAdmin, databaseRequired, createInvoice)
router.put('/invoices/:id', requireAdmin, databaseRequired, updateInvoice)
router.delete('/invoices/:id', requireAdmin, databaseRequired, deleteInvoice)

module.exports = router
