const express = require('express');
const router = express.Router();
const reportController = require('../../controllers/report.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.get('/sales', authorize('reports.read'), reportController.getSalesReport);

module.exports = router;
