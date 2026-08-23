const invoiceService = require('../services/invoice.service');

async function getReceipt(req, res) {
  try {
    const receipt = await invoiceService.getFullReceipt(req.params.orderId);
    if (!receipt) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } });
    res.json({ success: true, data: receipt });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

module.exports = { getReceipt };
