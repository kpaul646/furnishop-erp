const express = require('express');
const router = express.Router();
const staffController = require('../../controllers/staff.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);
router.get('/dashboard', staffController.getStaffDashboard);

module.exports = router;
