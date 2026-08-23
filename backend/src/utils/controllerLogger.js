/**
 * Standardized logging utility for controllers.
 * Ensures consistent log format across all endpoints.
 */
const logger = require('./logger');

function logRequest(req, action, extra = {}) {
  logger.info(action, {
    requestId: req.requestId,
    userId: req.user?.sub,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
    ...extra,
  });
}

function logError(req, action, error) {
  logger.error(action, {
    requestId: req.requestId,
    userId: req.user?.sub,
    method: req.method,
    path: req.originalUrl,
    error: error.message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  });
}

module.exports = { logRequest, logError };
