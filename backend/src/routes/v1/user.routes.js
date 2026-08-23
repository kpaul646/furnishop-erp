const express = require('express');
const router = express.Router();
const profileController = require('../../controllers/profile.controller');
const notificationController = require('../../controllers/notification.controller');
const auditController = require('../../controllers/audit.controller');
const { authenticate } = require('../../middleware/auth.middleware');

router.use(authenticate);

// Profile routes
router.get('/profile', profileController.getProfile);
router.patch('/profile', profileController.updateProfile);
router.post('/profile/password', profileController.updatePassword);

// Notification routes
router.get('/notifications', notificationController.getNotifications);
router.patch('/notifications/:notificationId/read', notificationController.markAsRead);
router.post('/notifications/mark-all-read', notificationController.markAllAsRead);

// Audit routes
router.get('/audit-logs', auditController.getAuditLogs);

module.exports = router;
