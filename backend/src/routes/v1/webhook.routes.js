const express = require('express');
const router = express.Router();
const webhookController = require('../../controllers/webhook.controller');

router.post('/mpesa/callback', webhookController.mpesaCallback);

module.exports = router;
