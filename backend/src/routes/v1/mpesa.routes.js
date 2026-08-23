const express = require('express');
const router = express.Router();
const mpesaController = require('../../controllers/mpesa.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.post('/stkpush', mpesaController.initiatePayment);
router.get('/query/:checkoutRequestId', mpesaController.queryPayment);

module.exports = router;
