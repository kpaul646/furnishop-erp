const express = require('express');
const router = express.Router();
const { orgFilter } = require('../../middleware/org.middleware');

// Reviews
router.use('/reviews', require('./review.routes'));
// Loyalty
router.use('/loyalty', require('./loyalty.routes'));
// Wishlist
router.use('/wishlist', require('./wishlist.routes'));
// Auth
router.use('/auth', require('./auth.routes'));
// Business
router.use('/stores', require('./store.routes'));
router.use('/products', require('./product.routes'));
router.use('/orders', require('./order.routes'));
router.use('/pos', require('./pos.routes'));
router.use('/transfers', require('./transfer.routes'));
router.use('/invoices', require('./invoice.routes'));
// Marketing
router.use('/adverts', require('./advert.routes'));
// Staff
router.use('/staff', require('./staff.routes'));
// Admin
router.use('/admin', require('./admin.routes'));
// Organization
router.use('/organization', require('./organization.routes'));
// NEW MODULES
router.use('/finance', require('./finance.routes'));
router.use('/hr', require('./hr.routes'));
router.use('/sales', require('./sales.routes'));
router.use('/extended', require('./extended.routes'));
// USER ROUTES
router.use('/user', require('./user.routes'));
// Reports
router.use('/reports', require('./report.routes'));
router.use('/profit', require('./profit.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/analytics', require('./analytics.routes'));
// Payments
router.use('/mpesa', require('./mpesa.routes'));
router.use('/mpesa-complete', require('./mpesa-complete.routes'));
router.use('/payments/process', require('./payment.routes'));
// Messages
router.use('/messages', require('./message.routes'));
router.use('/communication', require('./communication.routes'));
// Customer Portal
router.use('/customer-portal', require('./customer-portal.routes'));
// Email Automation
router.use('/email', require('./email.routes'));
// Payroll Workflow
router.use('/payroll-workflow', require('./payroll-workflow.routes'));
// Webhooks
router.use('/webhooks', require('./webhook.routes'));
// Public
router.use('/location', require('./location.routes'));
router.use('/public', require('./public.routes'));

module.exports = router;

