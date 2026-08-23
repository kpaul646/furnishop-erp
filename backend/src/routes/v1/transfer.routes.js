const express = require('express');
const router = express.Router();
const transferController = require('../../controllers/transfer.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');

router.use(authenticate);

router.post('/', authorize('inventory.transfer'), transferController.createTransfer);
router.get('/', authorize('inventory.read'), transferController.listTransfers);
router.post('/:id/approve', authorize('inventory.transfer'), transferController.approveTransfer);
router.post('/:id/complete', authorize('inventory.transfer'), transferController.completeTransfer);

module.exports = router;
