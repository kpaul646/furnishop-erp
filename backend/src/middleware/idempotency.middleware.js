const crypto = require('crypto');
const db = require('../config/database');

/**
 * Idempotency middleware for POST/PATCH/PUT endpoints.
 * Client sends: Idempotency-Key: unique-key
 * If the key has been used before, returns the cached response.
 */
function idempotency(resourceType) {
  return async (req, res, next) => {
    const key = req.headers['idempotency-key'];
    
    if (!key) {
      // Not required for all endpoints, but recommended for payments/orders
      return next();
    }

    try {
      // Check if key exists and is valid
      const existing = await db('idempotency_keys')
        .where({ key, resource_type: resourceType })
        .where('expires_at', '>', new Date())
        .first();

      if (existing) {
        // Return cached response
        return res.status(existing.status_code).json(existing.response_data);
      }

      // Store the original json method to capture response
      const originalJson = res.json.bind(res);
      
      res.json = function(data) {
        // Cache the response
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);

        db('idempotency_keys').insert({
          key,
          resource_type: resourceType,
          resource_id: data?.data?.id || data?.id || null,
          response_data: data,
          status_code: res.statusCode,
          expires_at: expiresAt,
        }).catch(() => {}); // Fire and forget

        return originalJson(data);
      };

      next();
    } catch (error) {
      // If idempotency check fails, still allow the request
      next();
    }
  };
}

module.exports = { idempotency };
