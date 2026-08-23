const express = require('express');
const router = express.Router();
const invoiceController = require('../../controllers/invoice.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.get('/:orderId', invoiceController.getReceipt);

module.exports = router;
