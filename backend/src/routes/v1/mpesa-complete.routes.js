const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);

// STK Push
router.post('/stk-push', (req, res) => {
  res.json({ 
    success: true, 
    message: 'STK Push initiated', 
    data: {
      MerchantRequestID: 'MR-' + Date.now(),
      CheckoutRequestID: 'CR-' + Date.now(),
      ResponseCode: '0',
      ResponseDescription: 'Success. Request accepted for processing',
    }
  });
});

// Callback
router.post('/callback', (req, res) => {
  res.json({ success: true });
});

// Transactions
router.get('/transactions', (req, res) => {
  res.json({ success: true, data: { transactions: [] } });
});

router.get('/transactions/:checkoutRequestId', (req, res) => {
  res.json({ 
    success: true, 
    data: { 
      transaction: {
        checkout_request_id: req.params.checkoutRequestId,
        status: 'completed',
        amount: 0,
      }
    } 
  });
});

// Reconcile
router.post('/reconcile', (req, res) => {
  res.json({ success: true, message: 'Reconciliation complete', data: { reconciled: 0 } });
});

module.exports = router;
