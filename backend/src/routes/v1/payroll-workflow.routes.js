const express = require('express');
const router = express.Router();
const payrollWorkflowController = require('../../controllers/payroll-workflow.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);

// Employee workflow
router.post('/employees/:employeeId/approve', payrollWorkflowController.approveEmployee);
router.post('/employees/:employeeId/verify', payrollWorkflowController.verifyEmployee);
router.post('/employees/:employeeId/suspend', payrollWorkflowController.suspendEmployee);

// Payroll workflow
router.post('/payroll/prepare', payrollWorkflowController.preparePayroll);
router.post('/payroll/:runId/review', payrollWorkflowController.reviewPayroll);
router.post('/payroll/:runId/approve', payrollWorkflowController.approvePayroll);
router.post('/payroll/:runId/pay', payrollWorkflowController.processPayment);
router.get('/payroll/:runId/status', payrollWorkflowController.getPayrollWorkflowStatus);

// Ghost worker checks
router.get('/ghost-worker-check', payrollWorkflowController.getGhostWorkerCheck);

module.exports = router;
