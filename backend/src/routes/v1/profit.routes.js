const express = require('express');
const router = express.Router();
const profitController = require('../../controllers/profit.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.get('/', profitController.getProfitReport);

module.exports = router;
