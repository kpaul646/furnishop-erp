const express = require('express');
const router = express.Router();
const posController = require('../../controllers/pos.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');

router.use(authenticate);

router.get('/products', authorize('pos.access'), posController.searchProducts);
router.post('/sale', authorize('pos.access'), posController.processSale);
router.get('/daily-summary', authorize('reports.read'), posController.dailySummary);

module.exports = router;
