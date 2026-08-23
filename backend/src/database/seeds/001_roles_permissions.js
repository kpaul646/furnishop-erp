exports.seed = async function(knex) {
  // Clear existing data in correct order
  await knex('role_permissions').del();
  await knex('permissions').del();
  await knex('user_roles').del();
  await knex('roles').del();

  // Insert permissions
  const permissions = await knex('permissions').insert([
    { resource: 'products', action: 'read', description: 'View products' },
    { resource: 'products', action: 'write', description: 'Create and edit products' },
    { resource: 'products', action: 'delete', description: 'Delete products' },
    { resource: 'inventory', action: 'read', description: 'View inventory levels' },
    { resource: 'inventory', action: 'adjust', description: 'Adjust inventory counts' },
    { resource: 'inventory', action: 'transfer', description: 'Transfer between stores' },
    { resource: 'orders', action: 'read', description: 'View orders' },
    { resource: 'orders', action: 'create', description: 'Create orders' },
    { resource: 'orders', action: 'update', description: 'Update order status' },
    { resource: 'orders', action: 'cancel', description: 'Cancel orders' },
    { resource: 'orders', action: 'refund', description: 'Process refunds' },
    { resource: 'pos', action: 'access', description: 'Access POS interface' },
    { resource: 'pos', action: 'process_payment', description: 'Process payments' },
    { resource: 'pos', action: 'apply_discount', description: 'Apply discounts' },
    { resource: 'payments', action: 'read', description: 'View payments' },
    { resource: 'payments', action: 'reconcile', description: 'Reconcile payments' },
    { resource: 'customers', action: 'read', description: 'View customers' },
    { resource: 'customers', action: 'write', description: 'Manage customers' },
    { resource: 'customers', action: 'export', description: 'Export customer data' },
    { resource: 'adverts', action: 'read', description: 'View adverts' },
    { resource: 'adverts', action: 'create', description: 'Create adverts' },
    { resource: 'adverts', action: 'publish', description: 'Publish adverts to website' },
    { resource: 'reports', action: 'read', description: 'View reports' },
    { resource: 'reports', action: 'export', description: 'Export reports' },
    { resource: 'users', action: 'read', description: 'View users' },
    { resource: 'users', action: 'create', description: 'Create users' },
    { resource: 'users', action: 'manage_roles', description: 'Assign roles' },
    { resource: 'system', action: 'configure', description: 'System configuration' },
    { resource: 'system', action: 'audit_logs', description: 'View audit logs' },
  ]).returning('*');

  const perm = (resource, action) =>
    permissions.find(p => p.resource === resource && p.action === action).id;

  // Insert roles
  const roles = await knex('roles').insert([
    { name: 'super_admin', hierarchy_level: 0, is_system_role: true, description: 'Full system access' },
    { name: 'regional_manager', hierarchy_level: 10, is_system_role: true, description: 'Manages multiple stores' },
    { name: 'store_manager', hierarchy_level: 20, is_system_role: true, description: 'Manages a single store' },
    { name: 'sales_associate', hierarchy_level: 30, is_system_role: true, description: 'Floor sales staff' },
    { name: 'delivery_personnel', hierarchy_level: 40, is_system_role: true, description: 'Handles deliveries' },
    { name: 'customer', hierarchy_level: 50, is_system_role: true, description: 'Buying customer' },
  ]).returning('*');

  const role = (name) => roles.find(r => r.name === name).id;

  // Super admin gets all permissions
  const superAdminPerms = permissions.map(p => ({
    role_id: role('super_admin'),
    permission_id: p.id,
  }));

  // Store manager permissions
  const storeManagerPerms = [
    perm('products', 'read'), perm('products', 'write'),
    perm('inventory', 'read'), perm('inventory', 'adjust'),
    perm('orders', 'read'), perm('orders', 'create'), perm('orders', 'update'),
    perm('pos', 'access'), perm('pos', 'process_payment'), perm('pos', 'apply_discount'),
    perm('payments', 'read'), perm('customers', 'read'), perm('customers', 'write'),
    perm('reports', 'read'),
  ].map(pid => ({ role_id: role('store_manager'), permission_id: pid }));

  // Sales associate permissions
  const salesAssociatePerms = [
    perm('products', 'read'), perm('inventory', 'read'),
    perm('orders', 'read'), perm('orders', 'create'),
    perm('pos', 'access'), perm('pos', 'process_payment'),
    perm('customers', 'read'),
  ].map(pid => ({ role_id: role('sales_associate'), permission_id: pid }));

  // Delivery personnel
  const deliveryPerms = [
    perm('orders', 'read'), perm('orders', 'update'),
  ].map(pid => ({ role_id: role('delivery_personnel'), permission_id: pid }));

  // Customer
  const customerPerms = [
    perm('orders', 'read'), perm('orders', 'create'), perm('products', 'read'),
  ].map(pid => ({ role_id: role('customer'), permission_id: pid }));

  await knex('role_permissions').insert([
    ...superAdminPerms,
    ...storeManagerPerms,
    ...salesAssociatePerms,
    ...deliveryPerms,
    ...customerPerms,
  ]);
};