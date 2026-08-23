const db = require('../config/database');
const logger = require('../utils/logger');

/**
 * Enforce store-level scope for non-global users.
 * This middleware must run AFTER authenticate middleware.
 * 
 * Usage: router.use(enforceScope('store_id_param'))
 * 
 * For endpoints where the store is in the URL params:
 *   GET /api/v1/stores/:id  →  enforceScope('id')
 * 
 * For endpoints where store is in query:
 *   GET /api/v1/products?storeId=xxx  →  enforceScope('query', 'storeId')
 * 
 * For endpoints where store is in body:
 *   POST /api/v1/orders  →  enforceScope('body', 'storeId')
 */
function enforceScope(source = 'params', field = 'storeId') {
  return async (req, res, next) => {
    try {
      // Super admin bypasses all scope checks
      const isSuperAdmin = req.user?.roles?.some(r => r.name === 'super_admin');
      if (isSuperAdmin) return next();

      // Regional managers may have broader access
      const isRegionalManager = req.user?.roles?.some(r => r.name === 'regional_manager');
      
      // Get the user's scope from the JWT
      const userScope = req.user?.scope;
      
      // If user has global scope (e.g., admin), allow
      if (userScope?.type === 'global' && !userScope?.storeId) {
        return next();
      }

      // Determine the requested store ID based on source
      let requestedStoreId;
      switch (source) {
        case 'params':
          requestedStoreId = req.params[field];
          break;
        case 'query':
          requestedStoreId = req.query[field];
          break;
        case 'body':
          requestedStoreId = req.body[field];
          break;
        default:
          requestedStoreId = null;
      }

      // If no store ID is being accessed, check if the endpoint itself is store-scoped
      if (!requestedStoreId) {
        // For store-scoped users, automatically filter to their store
        if (userScope?.type === 'store' && userScope?.storeId) {
          // Modify the query to only show their store's data
          if (source === 'query' || !source) {
            req.query = { ...req.query, storeId: userScope.storeId };
          }
          return next();
        }
        // No store ID requested and user isn't store-scoped - allow
        return next();
      }

      // User is store-scoped - verify they can access this specific store
      if (userScope?.type === 'store' && userScope?.storeId) {
        if (requestedStoreId !== userScope.storeId) {
          logger.warn('Scope violation attempt', {
            userId: req.user.sub,
            userStore: userScope.storeId,
            requestedStore: requestedStoreId,
            endpoint: req.originalUrl,
            requestId: req.requestId,
          });

          return res.status(403).json({
            success: false,
            error: {
              code: 'SCOPE_VIOLATION',
              message: 'You can only access your assigned store',
              requestId: req.requestId,
            },
          });
        }
        return next();
      }

      // Regional manager - verify store is in their region
      if (isRegionalManager && userScope?.regionId) {
        const store = await db('stores').where({ id: requestedStoreId }).first();
        if (!store || store.region !== userScope.regionId) {
          return res.status(403).json({
            success: false,
            error: {
              code: 'SCOPE_VIOLATION',
              message: 'You can only access stores in your region',
              requestId: req.requestId,
            },
          });
        }
        return next();
      }

      // Fallback - user has some other scope configuration
      logger.warn('Unknown scope configuration', {
        userId: req.user.sub,
        scope: userScope,
        endpoint: req.originalUrl,
      });

      return res.status(403).json({
        success: false,
        error: {
          code: 'SCOPE_VIOLATION',
          message: 'Access denied',
          requestId: req.requestId,
        },
      });
    } catch (error) {
      logger.error('Scope enforcement error', { error: error.message });
      return res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Error checking access permissions',
          requestId: req.requestId,
        },
      });
    }
  };
}

/**
 * For list endpoints - automatically filters results to user's scope
 * Instead of blocking, silently add WHERE store_id = user's store
 */
function applyScopeFilter(req, res, next) {
  const isSuperAdmin = req.user?.roles?.some(r => r.name === 'super_admin');
  if (isSuperAdmin) return next();

  const userScope = req.user?.scope;
  if (userScope?.type === 'store' && userScope?.storeId) {
    // Add store filter to query
    req.scopeFilter = { store_id: userScope.storeId };
  } else if (userScope?.type === 'region' && userScope?.regionId) {
    req.scopeFilter = { region: userScope.regionId };
  }

  next();
}

module.exports = { enforceScope, applyScopeFilter };
