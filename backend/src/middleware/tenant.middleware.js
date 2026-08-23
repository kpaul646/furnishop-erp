/**
 * Tenant isolation middleware.
 * Ensures queries are scoped to the user's organization.
 * Must run after authenticate middleware.
 */
function tenantIsolation(req, res, next) {
  // If multi-tenancy is not enabled, skip
  if (!req.user?.organizationId) return next();

  // Store tenant context for use in queries
  req.tenantId = req.user.organizationId;
  
  // For super admins, allow cross-tenant access with ?organizationId=xxx
  const isSuperAdmin = req.user?.roles?.some(r => r.name === 'super_admin');
  if (isSuperAdmin && req.query.organizationId) {
    req.tenantId = req.query.organizationId;
  }

  next();
}

/**
 * Apply tenant filter to database queries.
 * Usage in controllers:
 *   const query = db('products').where(tenantFilter(req));
 */
function tenantFilter(req) {
  if (!req.tenantId) return {};
  return { organization_id: req.tenantId };
}

module.exports = { tenantIsolation, tenantFilter };
