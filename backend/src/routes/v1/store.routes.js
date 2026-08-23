const express = require('express');
const router = express.Router();
const storeController = require('../../controllers/store.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { enforceScope } = require('../../middleware/scope.middleware');
const { validate } = require('../../validators');
const { createStoreSchema, updateStoreSchema, assignStaffSchema } = require('../../validators/store.validator');

router.use(authenticate);
router.use(require('../../middleware/org.middleware').orgFilter);

router.post('/', authorize('system.configure'), validate(createStoreSchema), storeController.createStore);
router.get('/', authorize('products.read'), storeController.listStores);
router.get('/:id/dashboard', authorize('products.read'), storeController.getStoreDashboard);
router.get('/:id', authorize('products.read'), enforceScope('params', 'id'), storeController.getStore);
router.patch('/:id', authorize('system.configure'), enforceScope('params', 'id'), validate(updateStoreSchema), storeController.updateStore);
router.post('/:id/staff', authorize('users.manage_roles'), enforceScope('params', 'id'), validate(assignStaffSchema), storeController.assignStaff);
router.get('/:id/staff', authorize('users.read'), enforceScope('params', 'id'), storeController.listStaff);
router.delete('/:id/staff/:userId', authorize('users.manage_roles'), enforceScope('params', 'id'), storeController.removeStaff);

module.exports = router;

