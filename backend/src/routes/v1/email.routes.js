const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);

// Get email queue
router.get('/queue', (req, res) => {
  res.json({ success: true, data: { emails: [] } });
});

// Process email queue
router.post('/process-queue', (req, res) => {
  res.json({ success: true, message: 'Email queue processed', data: { processed: 0 } });
});

module.exports = router;
