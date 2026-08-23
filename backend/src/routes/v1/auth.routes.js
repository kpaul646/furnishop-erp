const express = require('express');
const router = express.Router();
const authController = require('../../controllers/auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { validate } = require('../../validators');
const { registerSchema, loginSchema, refreshSchema, passwordResetRequestSchema, passwordResetSchema } = require('../../validators/auth.validator');
const rateLimits = require('../../config/rateLimit.config');

// Public auth routes with rate limiting
router.post('/register', rateLimits.register, validate(registerSchema), authController.register);
router.post('/login', rateLimits.login, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);

// Password reset
router.post('/forgot-password', rateLimits.passwordReset, validate(passwordResetRequestSchema), authController.forgotPassword);
router.post('/reset-password', rateLimits.passwordReset, validate(passwordResetSchema), authController.resetPassword);

// Email verification
router.post('/verify-email', authController.verifyEmail);

// Protected auth routes
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.me);
router.patch('/profile', authenticate, authController.updateProfile);

module.exports = router;

