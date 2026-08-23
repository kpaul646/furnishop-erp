const path = require('path');
const fs = require('fs');

/**
 * Middleware to block access to system files and directories.
 * Only super_admin can access certain sensitive endpoints.
 */
function blockFileAccess(req, res, next) {
  const url = req.url.toLowerCase();
  
  // Block any attempt to access system files
  const blockedPatterns = [
    '.env', '.git', 'node_modules', 'package.json', 'package-lock.json',
    'knexfile', 'dockerfile', '.dockerignore', 'server.js',
    '/src/', '/config/', '/migrations/', '/seeds/',
    '.sql', '.log', '.json', '.xml', '.ini', '.cfg', '.conf',
    'wp-admin', 'adminer', 'phpmyadmin', 'mysql', 'sqlite',
    '/../', '/..%2f', '..;', '%00', '.htaccess',
  ];

  for (const pattern of blockedPatterns) {
    if (url.includes(pattern)) {
      // Log the attempt
      const logger = require('../utils/logger');
      logger.warn('BLOCKED FILE ACCESS ATTEMPT', {
        url: req.url,
        ip: req.ip,
        method: req.method,
        userAgent: req.headers['user-agent'],
        requestId: req.requestId,
      });

      return res.status(403).json({
        success: false,
        error: {
          code: 'ACCESS_DENIED',
          message: 'Access to this resource is forbidden',
          requestId: req.requestId,
        },
      });
    }
  }

  next();
}

/**
 * Only allow super_admin to access sensitive admin routes
 */
function superAdminOnly(req, res, next) {
  const isSuperAdmin = req.user?.roles?.some(r => r.name === 'super_admin');
  
  if (!isSuperAdmin) {
    const logger = require('../utils/logger');
    logger.warn('NON-SUPERADMIN ACCESS ATTEMPT', {
      userId: req.user?.sub,
      url: req.url,
      ip: req.ip,
      requestId: req.requestId,
    });

    return res.status(403).json({
      success: false,
      error: {
        code: 'SUPERADMIN_ONLY',
        message: 'Only super administrators can access this resource',
        requestId: req.requestId,
      },
    });
  }

  next();
}

/**
 * Rate limit for file access attempts (anti-scanning)
 */
const fileAccessLimiter = require('express-rate-limit')({
  windowMs: 1 * 60 * 1000,
  max: 30,
  message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many requests' } },
});

module.exports = { blockFileAccess, superAdminOnly, fileAccessLimiter };
