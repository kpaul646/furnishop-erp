const express = require('express');
const router = express.Router();
const organizationController = require('../../controllers/organization.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { orgFilter } = require('../../middleware/org.middleware');

router.use(authenticate);
router.use(orgFilter);
router.get('/', organizationController.getOrganization);
router.put('/', organizationController.updateOrganization);
router.post('/logo', organizationController.uploadLogo);

module.exports = router;
