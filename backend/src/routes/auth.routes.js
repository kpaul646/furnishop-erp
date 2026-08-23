const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate, loginLimiter } = require('../middleware/auth.middleware');

// Public routes
router.post('/register', authController.register);
router.post('/login', loginLimiter, authController.login);
router.post('/refresh', authController.refresh);

// Protected routes (require valid access token)
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.me);

module.exports = router;
