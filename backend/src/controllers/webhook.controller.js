const mpesaService = require('../services/mpesa.service');
const logger = require('../utils/logger');

async function mpesaCallback(req, res) {
  try {
    logger.info('M-Pesa callback received', { body: req.body });
    const result = await mpesaService.processCallback(req.body);
    
    // Always return success to Safaricom
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error) {
    logger.error('M-Pesa callback error', { error: error.message });
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
}

module.exports = { mpesaCallback };
