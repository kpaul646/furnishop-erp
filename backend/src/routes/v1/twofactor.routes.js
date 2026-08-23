const express = require('express');
const router = express.Router();
const twoFactorService = require('../../services/twofactor.service');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);

router.post('/setup', async (req, res) => {
  try {
    const result = await twoFactorService.setupForUser(req.user.sub);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const result = await twoFactorService.verifyAndEnable(req.user.sub, req.body.token);
    if (result.success) res.json({ success: true, message: result.message });
    else res.status(400).json({ success: false, error: { code: 'INVALID_TOKEN', message: result.error } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
});

module.exports = router;
