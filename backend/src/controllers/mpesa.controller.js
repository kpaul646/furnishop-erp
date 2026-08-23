const mpesaService = require('../services/mpesa.service');
const logger = require('../utils/logger');

async function initiatePayment(req, res) {
  try {
    const { phoneNumber, amount, orderNumber, accountReference } = req.body;
    
    if (!phoneNumber || !amount || !orderNumber) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Phone number, amount, and order number required' } });
    }

    const result = await mpesaService.stkPush(phoneNumber, amount, orderNumber, accountReference);
    
    if (result.success) {
      res.json({ success: true, data: result, message: 'STK Push sent. Check your phone to complete payment.' });
    } else {
      res.status(400).json({ success: false, error: { code: 'PAYMENT_FAILED', message: result.error } });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Payment initiation failed' } });
  }
}

async function queryPayment(req, res) {
  try {
    const { checkoutRequestId } = req.params;
    const result = await mpesaService.queryStatus(checkoutRequestId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Query failed' } });
  }
}

module.exports = { initiatePayment, queryPayment };
