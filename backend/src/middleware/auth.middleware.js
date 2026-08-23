const tokenService = require('../services/token.service');
const logger = require('../utils/logger');

/**
 * Verify JWT access token from Authorization header
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = tokenService.verifyAccessToken(token);

  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  req.user = decoded;
  req.requestId = require('crypto').randomUUID();
  next();
}

/**
 * Require specific permission(s) to access a route
 * Usage: authorize('products.read') or authorize(['products.write', 'products.delete'])
 */
function authorize(...requiredPermissions) {
  // Flatten if array of arrays was passed
  const permissions = requiredPermissions.flat();
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Super admin bypasses all permission checks
    const isSuperAdmin = req.user.roles?.some(r => r.name === 'super_admin');
    if (isSuperAdmin) {
      return next();
    }

    const userPermissions = req.user.permissions || [];
    const hasPermission = permissions.every(p => userPermissions.includes(p));

    if (!hasPermission) {
      logger.warn('Access denied - insufficient permissions', {
        userId: req.user.sub,
        required: permissions,
        userPermissions,
      });
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        required: permissions,
      });
    }

    next();
  };
}

/**
 * Rate limiter specifically for authentication routes
 */
const authLimiter = require('express-rate-limit')({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please try again later.' },
});

/**
 * Strict rate limiter for login (anti-brute force)
 */
const loginLimiter = require('express-rate-limit')({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Account temporarily locked. Try again in 15 minutes.' },
});

module.exports = { authenticate, authorize, authLimiter, loginLimiter };
