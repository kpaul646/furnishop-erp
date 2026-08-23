const db = require('../config/database');
const logger = require('../utils/logger');

/**
 * Enhanced authorize middleware that verifies permissions in real-time
 * against the database, not just the JWT claims.
 * Use for sensitive operations only (not every request).
 */
function authorizeLive(...requiredPermissions) {
  const permissions = requiredPermissions.flat();
  
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
    }

    try {
      // Super admin bypass
      const isSuperAdmin = req.user.roles?.some(r => r.name === 'super_admin');
      if (isSuperAdmin) return next();

      // Fetch current permissions from DB
      const roleRecords = await db('user_roles')
        .where({ user_id: req.user.sub })
        .where(function() {
          this.whereNull('expires_at').orWhere('expires_at', '>', db.fn.now());
        })
        .select('role_id');

      const roleIds = roleRecords.map(r => r.role_id);
      
      if (roleIds.length === 0) {
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'No active roles' } });
      }

      const userPermissions = await db('role_permissions')
        .join('permissions', 'role_permissions.permission_id', 'permissions.id')
        .whereIn('role_permissions.role_id', roleIds)
        .distinct('permissions.resource', 'permissions.action')
        .select(db.raw("permissions.resource || '.' || permissions.action as permission"));

      const permissionSet = new Set(userPermissions.map(p => p.permission));
      const hasAll = permissions.every(p => permissionSet.has(p));

      if (!hasAll) {
        logger.warn('Live permission check failed', {
          userId: req.user.sub,
          required: permissions,
          has: [...permissionSet],
        });
        return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Insufficient permissions (live check)' } });
      }

      next();
    } catch (error) {
      logger.error('Live permission check error', { error: error.message });
      return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Permission check failed' } });
    }
  };
}

module.exports = { authorizeLive };
