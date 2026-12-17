const express = require('express')
const rateLimit = require('express-rate-limit')
const databaseRequired = require('../middleware/databaseRequired')
const requireAdmin = require('../middleware/requireAdmin')
const {
  createAdminAccount,
  deleteAdminAccount,
  listAdminAccounts,
  listAdminAccountRequests,
  login,
  logout,
  requestAdminAccount,
  reviewAdminAccountRequest,
  session,
  updateAdminAccount,
} = require('../controllers/authController')
const { requireTrustedOrigin } = require('../middleware/requireAdmin')
const {
  createInvoice, deleteInvoice, getInvoice, listInvoices, updateInvoice, invoiceHistory, downloadInvoice,
} = require('../controllers/invoiceController')
const {
  createInvoiceTemplate, deleteInvoiceTemplate, listInvoiceTemplates, updateInvoiceTemplate,
} = require('../controllers/invoiceTemplateController')
const {
  deleteEnquiry, listEnquiries, updateEnquiry,
} = require('../controllers/enquiryController')
const international = require('../controllers/internationalAdminController')
const tourism = require('../controllers/tourismAdminController')
const notebook = require('../controllers/notebookController')

const router = express.Router()

router.post('/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
}), databaseRequired, login)
router.post('/account-requests', rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
}), databaseRequired, requestAdminAccount)
router.get('/session', databaseRequired, requireAdmin, session)
router.post('/logout', requireTrustedOrigin, logout)
router.get('/accounts', databaseRequired, requireAdmin, listAdminAccounts)
router.post('/accounts', databaseRequired, requireAdmin, createAdminAccount)
router.patch('/accounts/:id', databaseRequired, requireAdmin, updateAdminAccount)
router.delete('/accounts/:id', databaseRequired, requireAdmin, deleteAdminAccount)
router.get('/account-requests', databaseRequired, requireAdmin, listAdminAccountRequests)
router.patch('/account-requests/:id', databaseRequired, requireAdmin, reviewAdminAccountRequest)

router.get('/enquiries', databaseRequired, requireAdmin, listEnquiries)
router.patch('/enquiries/:id', databaseRequired, requireAdmin, updateEnquiry)
router.delete('/enquiries/:id', databaseRequired, requireAdmin, deleteEnquiry)

router.use(['/agents', '/notes', '/notebook'], databaseRequired, requireAdmin, (_request, response, next) => {
  response.set('Cache-Control', 'private, no-store')
  next()
})
router.get('/notebook', notebook.readNotebook)
router.post('/agents', notebook.saveAgent)
router.patch('/agents/:id', notebook.saveAgent)
router.post('/notes', notebook.createEntry)
router.use('/notes/:id', (request, response, next) => {
  if (!/^[0-9a-f]{24}$/i.test(request.params.id)) return response.status(400).json({ message: 'Invalid entry ID.' })
  next()
})
router.patch('/notes/:id', notebook.editNote)
router.delete('/notes/:id', notebook.deleteEntry)
router.post('/notes/:id/payments', notebook.recordPayment)

router.use('/invoices', databaseRequired, requireAdmin, (_request, response, next) => {
  response.set('Cache-Control', 'private, no-store')
  next()
})
router.get('/invoices', listInvoices)
router.post('/invoices', createInvoice)
router.get('/invoices/history', invoiceHistory)
router.get('/invoices/:id', getInvoice)
router.get('/invoices/:id/pdf', downloadInvoice)
router.put('/invoices/:id', updateInvoice)
router.delete('/invoices/:id', deleteInvoice)

router.get('/templates', databaseRequired, requireAdmin, listInvoiceTemplates)
router.post('/templates', databaseRequired, requireAdmin, createInvoiceTemplate)
router.put('/templates/:id', databaseRequired, requireAdmin, updateInvoiceTemplate)
router.delete('/templates/:id', databaseRequired, requireAdmin, deleteInvoiceTemplate)

router.use('/international', databaseRequired, requireAdmin)
router.get('/international', international.readSettings)
router.put('/international', international.updateSettings)
router.post('/international/rates/refresh', international.refreshRates)
router.get('/international/pages', international.listPages)
router.get('/international/page', international.getPage)
router.put('/international/page', international.savePage)
router.post('/international/page/draft', international.translatePage)
router.get('/international/tours', international.listTours)
router.put('/international/tours/:id', international.saveTour)

router.use('/tourism', databaseRequired, requireAdmin)
router.get('/tourism/pages', tourism.listPages)
router.get('/tourism/pages/:id', tourism.getPage)
router.post('/tourism/pages', tourism.savePage)
router.put('/tourism/pages/:id', tourism.savePage)

module.exports = router
