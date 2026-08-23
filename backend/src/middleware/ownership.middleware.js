const db = require('../config/database');

/**
 * Verify the authenticated user owns the resource or has admin access.
 * Usage: router.get('/:id', authenticate, authorizeOwner('orders', 'customer_id'), getOrder)
 */
function authorizeOwner(table, ownerColumn = 'customer_id', idParam = 'id') {
  return async (req, res, next) => {
    try {
      const isAdmin = req.user?.roles?.some(r => 
        ['super_admin', 'store_manager', 'regional_manager'].includes(r.name)
      );
      
      if (isAdmin) return next();

      const record = await db(table)
        .where({ [idParam]: req.params.id || req.params[idParam] })
        .first();

      if (!record) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Resource not found' } });
      }

      if (record[ownerColumn] !== req.user.sub) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'You do not own this resource' } });
      }

      next();
    } catch (error) {
      return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Ownership check failed' } });
    }
  };
}

module.exports = { authorizeOwner };
