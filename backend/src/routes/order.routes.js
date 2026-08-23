const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

router.post('/', authorize('orders.create'), orderController.createOrder);
router.get('/', authorize('orders.read'), orderController.listOrders);
router.get('/:id', authorize('orders.read'), orderController.getOrder);
router.patch('/:id/status', authorize('orders.update'), orderController.updateStatus);
router.post('/:id/pay', authorize('pos.process_payment'), orderController.recordPayment);

module.exports = router;