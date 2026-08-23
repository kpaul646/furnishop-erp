const paymentService = require('../services/payment.service');
const db = require('../config/database');

async function processPayment(req, res) {
  try {
    const { method, amount, phone, orderNumber, currency, reference } = req.body;
    
    if (!method || !amount) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Payment method and amount required' } });
    }

    const result = await paymentService.processPayment(method, {
      amount, phone, orderNumber, currency, reference,
    });

    if (result.success) {
      // Record payment in database
      if (method === 'cash' || method === 'bank_transfer') {
        // Find order and update payment status
        const order = await db('orders').where({ order_number: orderNumber }).first();
        if (order) {
          await db('payments').insert({
            order_id: order.id,
            amount,
            payment_method: method,
            status: 'completed',
            transaction_id: method + '-' + Date.now(),
          });
          await db('orders').where({ id: order.id }).update({ payment_status: 'paid' });
        }
      }
    }

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

module.exports = { processPayment };
