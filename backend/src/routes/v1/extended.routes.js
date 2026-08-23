const express = require('express');
const router = express.Router();
const extendedController = require('../../controllers/extended.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { orgFilter } = require('../../middleware/org.middleware');

router.use(authenticate);
router.use(orgFilter);

// Finance extended
router.get('/accounts-payable', extendedController.getAccountsPayable);
router.post('/accounts-payable', extendedController.createAccountPayable);
router.get('/accounts-receivable', extendedController.getAccountsReceivable);
router.get('/cash-management', extendedController.getCashManagement);
router.post('/cash-management', extendedController.createCashManagement);
router.get('/tax-management', extendedController.getTaxManagement);

// Sales extended
router.get('/price-lists', extendedController.getPriceLists);
router.post('/price-lists', extendedController.createPriceList);
router.get('/campaigns', extendedController.getCampaigns);
router.post('/campaigns', extendedController.createCampaign);
router.get('/commissions', extendedController.getCommissions);
router.post('/commissions', extendedController.createCommission);

// HR extended
router.get('/positions', extendedController.getPositions);
router.post('/positions', extendedController.createPosition);
router.get('/leave-requests', extendedController.getLeaveRequests);
router.post('/leave-requests', extendedController.createLeaveRequest);
router.get('/payslips', extendedController.getPayslips);

// Service
router.get('/cases', extendedController.getCases);
router.post('/cases', extendedController.createCase);
router.get('/knowledge-base', extendedController.getKnowledgeBase);
router.post('/knowledge-base', extendedController.createKnowledgeArticle);
router.get('/warranty-claims', extendedController.getWarrantyClaims);

// Manufacturing
router.get('/bom', extendedController.getBOMs);
router.post('/bom', extendedController.createBOM);
router.get('/production-orders', extendedController.getProductionOrders);
router.post('/production-orders', extendedController.createProductionOrder);
router.get('/work-centers', extendedController.getWorkCenters);

// Field Service
router.get('/work-orders', extendedController.getWorkOrders);
router.post('/work-orders', extendedController.createWorkOrder);

// Projects
router.get('/projects', extendedController.getProjects);
router.post('/projects', extendedController.createProject);
router.get('/project-tasks', extendedController.getProjectTasks);
router.post('/project-tasks', extendedController.createProjectTask);
router.get('/timesheets', extendedController.getTimesheets);
router.post('/timesheets', extendedController.createTimesheet);

// BI
router.get('/scheduled-reports', extendedController.getScheduledReports);
router.post('/scheduled-reports', extendedController.createScheduledReport);

module.exports = router;
