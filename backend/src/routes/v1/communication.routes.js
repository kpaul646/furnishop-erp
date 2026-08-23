const express = require('express');
const router = express.Router();
const communicationController = require('../../controllers/communication.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);

router.post('/email', communicationController.sendEmail);
router.post('/sms', communicationController.sendSMS);

module.exports = router;
