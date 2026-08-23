const express = require('express');
const router = express.Router();
const hrController = require('../../controllers/hr.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { orgFilter } = require('../../middleware/org.middleware');

router.use(authenticate);
router.use(orgFilter);

router.get('/employees', hrController.getEmployees);
router.post('/employees', hrController.createEmployee);
router.get('/attendance', hrController.getAttendance);
router.post('/attendance/clock-in', hrController.clockIn);
router.get('/leave-requests', hrController.getLeaveRequests);
router.post('/leave-requests', hrController.createLeaveRequest);
router.get('/payroll-runs', hrController.getPayrollRuns);
router.get('/payslips', hrController.getPayslips);
router.get('/payslips/:payslipId', hrController.getPayslipById);
router.post('/payroll/generate', hrController.generatePayslips);

module.exports = router;

