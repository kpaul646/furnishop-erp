const express = require('express');
const router = express.Router();
const salesController = require('../../controllers/sales.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { orgFilter } = require('../../middleware/org.middleware');

router.use(authenticate);
router.use(orgFilter);

router.get('/leads', salesController.getLeads);
router.post('/leads', salesController.createLead);
router.get('/opportunities', salesController.getOpportunities);
router.post('/opportunities', salesController.createOpportunity);
router.get('/campaigns', salesController.getCampaigns);
router.post('/campaigns', salesController.createCampaign);

module.exports = router;
