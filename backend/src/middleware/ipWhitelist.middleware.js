const logger = require('../utils/logger');

function ipWhitelist(allowedIPs = ['127.0.0.1', '::1', '192.168.100.13']) {
  return (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress;
    if (allowedIPs.includes(clientIP) || allowedIPs.includes('*')) return next();
    
    logger.warn('IP BLOCKED', { ip: clientIP, url: req.url });
    return res.status(403).json({ success: false, error: { code: 'IP_BLOCKED', message: 'Access denied from your location' } });
  };
}

module.exports = { ipWhitelist };
