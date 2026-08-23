const express = require('express');
const router = express.Router();
const orderController = require('../../controllers/order.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { enforceScope, applyScopeFilter } = require('../../middleware/scope.middleware');
const { validate } = require('../../validators');
const { createOrderSchema, updateStatusSchema, recordPaymentSchema, orderQuerySchema } = require('../../validators/order.validator');

router.use(authenticate);
router.use(require('../../middleware/org.middleware').orgFilter);

// Create order - enforce store scope on the storeId in body
router.post('/', authorize('orders.create'), enforceScope('body', 'storeId'), validate(createOrderSchema), orderController.createOrder);

// List orders - apply scope filter
router.get('/', authorize('orders.read'), applyScopeFilter, validate(orderQuerySchema, 'query'), orderController.listOrders);

// Get/Update order - verify ownership or store scope
router.get('/:id', authorize('orders.read'), orderController.getOrder);
router.patch('/:id/status', authorize('orders.update'), validate(updateStatusSchema), orderController.updateStatus);
router.post('/:id/pay', authorize('pos.process_payment'), validate(recordPaymentSchema), orderController.recordPayment);

module.exports = router;

