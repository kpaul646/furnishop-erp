const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/database');
const logger = require('../utils/logger');

class TokenService {
  generateAccessToken(user) {
    return jwt.sign(
      {
        sub: user.id,
        email: user.email,
        roles: user.roles,
        permissions: user.permissions,
        scope: user.scope,
      },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m', jwtid: crypto.randomUUID() }
    );
  }

  async generateRefreshToken(user, ipAddress, userAgent, fingerprint) {
    const tokenFamily = crypto.randomUUID();
    const rawToken = crypto.randomBytes(64).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await db('sessions').insert({
      user_id: user.id,
      refresh_token_hash: tokenHash,
      token_family: tokenFamily,
      previous_token_hash: null,
      device_fingerprint: fingerprint,
      ip_address: ipAddress,
      user_agent: userAgent,
      is_valid: true,
      expires_at: expiresAt,
    });

    return { rawToken, tokenFamily, expiresAt };
  }

  verifyAccessToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch {
      return null;
    }
  }

  async rotateRefreshToken(oldTokenHash, ipAddress, fingerprint) {
    const session = await db('sessions')
      .where({ refresh_token_hash: oldTokenHash, is_valid: true })
      .first();

    if (!session) {
      logger.warn('Refresh token not found - possible token theft');
      return { success: false, reason: 'token_not_found' };
    }

    if (new Date(session.expires_at) < new Date()) {
      await db('sessions').where({ id: session.id }).update({ is_valid: false, revoked_reason: 'expired' });
      return { success: false, reason: 'expired' };
    }

    if (session.device_fingerprint !== fingerprint) {
      logger.warn('Device fingerprint mismatch - token theft detected', { userId: session.user_id });
      await db('sessions').where({ token_family: session.token_family }).update({
        is_valid: false, revoked_reason: 'token_theft_detected', revoked_at: new Date(),
      });
      return { success: false, reason: 'token_theft_detected' };
    }

    await db('sessions').where({ id: session.id }).update({
      is_valid: false, revoked_reason: 'token_rotation', revoked_at: new Date(),
    });

    const rawToken = crypto.randomBytes(64).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await db('sessions').insert({
      user_id: session.user_id,
      refresh_token_hash: tokenHash,
      token_family: session.token_family,
      previous_token_hash: oldTokenHash,
      device_fingerprint: fingerprint,
      ip_address: ipAddress,
      user_agent: session.user_agent,
      is_valid: true,
      expires_at: expiresAt,
    });

    const user = await this.getUserWithPermissions(session.user_id);
    return {
      success: true,
      accessToken: this.generateAccessToken(user),
      refreshToken: rawToken,
    };
  }

  async revokeSession(tokenHash) {
    const session = await db('sessions').where({ refresh_token_hash: tokenHash }).first();
    if (session) {
      await db('sessions').where({ id: session.id }).update({
        is_valid: false, revoked_reason: 'user_logout', revoked_at: new Date(),
      });
    }
  }

  async revokeAllUserSessions(userId, reason) {
    await db('sessions').where({ user_id: userId, is_valid: true }).update({
      is_valid: false, revoked_reason: reason || 'security_event', revoked_at: new Date(),
    });
  }

  async getUserWithPermissions(userId) {
    const user = await db('users').where({ id: userId, deleted_at: null }).select('id', 'email').first();
    if (!user) return null;

    const roles = await db('user_roles')
      .join('roles', 'user_roles.role_id', 'roles.id')
      .where({ 'user_roles.user_id': userId })
      .where(function() {
        this.whereNull('user_roles.expires_at').orWhere('user_roles.expires_at', '>', db.fn.now());
      })
      .select('roles.name', 'user_roles.scope_type', 'user_roles.store_id');

    const roleIds = roles.map(r => db('user_roles').where({ user_id: userId }).select('role_id').first());
    const permissions = await db('role_permissions')
      .join('permissions', 'role_permissions.permission_id', 'permissions.id')
      .whereIn('role_permissions.role_id', (await db('user_roles').where({ user_id: userId }).select('role_id')).map(r => r.role_id))
      .distinct('permissions.resource', 'permissions.action');

    return {
      ...user,
      roles: roles.map(r => ({ name: r.name, scopeType: r.scope_type, storeId: r.store_id })),
      permissions: permissions.map(p => p.resource + '.' + p.action),
      scope: { type: roles[0]?.scope_type || 'global', storeId: roles[0]?.store_id || null },
    };
  }
}

module.exports = new TokenService();


