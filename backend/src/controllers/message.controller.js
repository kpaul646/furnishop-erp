const emailService = require('../services/email.service');

async function sendMessage(req, res) {
  try {
    const { email, subject, message } = req.body;
    
    if (!email || !message) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Email and message required' } });
    }

    const result = await emailService.sendMail(email, subject || 'Message from FurniShop', message);
    
    if (result.success) {
      res.json({ success: true, message: 'Email sent!' });
    } else {
      res.status(500).json({ success: false, error: { code: 'SEND_FAILED', message: result.error } });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

module.exports = { sendMessage };
