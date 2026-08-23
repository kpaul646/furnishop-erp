const express = require('express');
const router = express.Router();
const storeController = require('../controllers/store.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authenticate);

// Store CRUD
router.post('/', authorize('system.configure'), storeController.createStore);
router.get('/', authorize('products.read'), storeController.listStores);
router.get('/:id', authorize('products.read'), storeController.getStore);
router.patch('/:id', authorize('system.configure'), storeController.updateStore);

// Staff management
router.post('/:id/staff', authorize('users.manage_roles'), storeController.assignStaff);
router.get('/:id/staff', authorize('users.read'), storeController.listStaff);
router.delete('/:id/staff/:userId', authorize('users.manage_roles'), storeController.removeStaff);

module.exports = router;