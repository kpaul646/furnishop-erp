const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/admin.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { superAdminOnly } = require('../../middleware/security.middleware');
const { validate } = require('../../validators');
const { assignRoleSchema } = require('../../validators/user.validator');

router.use(authenticate);

router.get('/users', authorize('users.read'), adminController.listUsers);
router.post('/users/:userId/roles', authorize('users.manage_roles'), validate(assignRoleSchema), adminController.assignRole);
router.delete('/users/:userId/roles/:roleId', authorize('users.manage_roles'), adminController.revokeRole);
router.delete('/users/:userId', authorize('users.manage_roles'), superAdminOnly, adminController.deleteUser);

module.exports = router;
