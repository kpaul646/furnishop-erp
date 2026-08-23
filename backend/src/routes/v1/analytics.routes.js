const express = require('express');
const router = express.Router();
const analyticsController = require('../../controllers/analytics.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.get('/', authorize('reports.read'), analyticsController.getAnalytics);

module.exports = router;
