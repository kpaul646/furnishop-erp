const express = require('express');
const router = express.Router();
const loyaltyController = require('../../controllers/loyalty.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.get('/', loyaltyController.getPoints);

module.exports = router;
