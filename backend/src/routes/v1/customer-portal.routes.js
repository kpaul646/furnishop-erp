const express = require('express');
const router = express.Router();
const customerPortalController = require('../../controllers/customer-portal.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);

router.get('/orders', customerPortalController.getMyOrders);
router.get('/orders/:orderId', customerPortalController.getMyOrder);
router.get('/invoices', customerPortalController.getMyInvoices);
router.get('/track/:orderNumber', customerPortalController.trackOrder);
router.post('/quote-request', customerPortalController.requestQuote);
router.post('/support-ticket', customerPortalController.submitSupportTicket);

module.exports = router;
