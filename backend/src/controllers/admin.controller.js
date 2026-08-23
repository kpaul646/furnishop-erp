const db = require('../config/database');
const auditService = require('../services/audit.service');
const logger = require('../utils/logger');

async function listUsers(req, res) {
  try {
    const users = await db('users')
      .where({ deleted_at: null })
      .whereNot('email', 'admin@furnishop.internal')
      .select('id', 'email', 'created_at', 'is_active')
      .orderBy('created_at', 'desc');
    for (const user of users) {
      const roles = await db('user_roles').join('roles', 'user_roles.role_id', 'roles.id')
        .where({ 'user_roles.user_id': user.id })
        .where(function() { this.whereNull('user_roles.expires_at').orWhere('user_roles.expires_at', '>', db.fn.now()); })
        .select('roles.id', 'roles.name', 'user_roles.store_id', 'user_roles.scope_type');
      user.roles = roles;
    }
    res.json({ success: true, data: { users } });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function assignRole(req, res) {
  try {
    const { roleName, storeId } = req.body;
    const userId = req.params.userId;
    const role = await db('roles').where({ name: roleName }).first();
    if (!role) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Role not found' } });
    if (roleName === 'super_admin' && !req.user.roles?.some(r => r.name === 'super_admin')) {
      return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Only super admins can assign super_admin role' } });
    }
    await db('user_roles').insert({ user_id: userId, role_id: role.id, scope_type: storeId ? 'store' : 'global', store_id: storeId || null, granted_by: req.user.sub });
    res.status(201).json({ success: true, message: 'Role assigned' });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function revokeRole(req, res) {
  try {
    await db('user_roles').where({ user_id: req.params.userId, role_id: req.params.roleId }).update({ expires_at: new Date() });
    res.json({ success: true, message: 'Role revoked' });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function deleteUser(req, res) {
  try {
    const userId = req.params.userId;
    if (userId === req.user.sub) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Cannot delete yourself' } });
    await db('users').where({ id: userId }).update({ deleted_at: new Date(), is_active: false });
    await db('sessions').where({ user_id: userId, is_valid: true }).update({ is_valid: false, revoked_reason: 'user_deleted', revoked_at: new Date() });
    await db('user_roles').where({ user_id: userId }).whereNull('expires_at').update({ expires_at: new Date() });
    await auditService.log({ actorId: req.user.sub, eventType: 'user.deleted', eventStatus: 'success', resourceType: 'user', resourceId: userId, req });
    res.json({ success: true, message: 'User deleted' });
  } catch (error) { res.status(500).json({ success: false }); }
}

module.exports = { listUsers, assignRole, revokeRole, deleteUser };

