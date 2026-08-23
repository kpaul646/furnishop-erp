const crypto = require('crypto');
const db = require('../config/database');
const encryption = require('../utils/encryption');
const passwordService = require('../services/password.service');
const tokenService = require('../services/token.service');
const auditService = require('../services/audit.service');
const logger = require('../utils/logger');

async function register(req, res) {
  try {
    const { email, password, fullName, phone } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const strength = passwordService.validateStrength(password);
    if (!strength.isValid) {
      return res.status(400).json({
        error: 'Password does not meet security requirements',
        requirements: strength.checks,
      });
    }

    const isPwned = await passwordService.isPwned(password);
    if (isPwned) {
      return res.status(400).json({
        error: 'This password has appeared in a data breach. Please choose a different password.',
      });
    }

    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await passwordService.hash(password);
    const emailEncrypted = encryption.encrypt(email);
    const fullNameEncrypted = encryption.encrypt(fullName);
    const phoneEncrypted = phone ? encryption.encrypt(phone) : null;

    const [user] = await db('users').insert({
      email,
      email_encrypted: emailEncrypted,
      full_name_encrypted: fullNameEncrypted,
      phone_encrypted: phoneEncrypted,
      password_hash: passwordHash,
      is_active: true,
      is_verified: false,
      accepted_terms_at: new Date(),
    }).returning(['id', 'email', 'created_at']);

    const customerRole = await db('roles').where({ name: 'customer' }).first();
    if (customerRole) {
      await db('user_roles').insert({
        user_id: user.id,
        role_id: customerRole.id,
        scope_type: 'global',
      });
    }

    await auditService.log({
      actorId: user.id,
      actorRole: 'customer',
      eventType: 'user.registered',
      eventStatus: 'success',
      resourceType: 'user',
      resourceId: user.id,
      changes: { email },
      req,
    });

    logger.info('New user registered', { userId: user.id, email });

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user.id, email: user.email, createdAt: user.created_at },
    });
  } catch (error) {
    logger.error('Registration failed', { error: error.message });
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await db('users').where({ email, deleted_at: null }).first();

    await db('login_attempts').insert({
      email_attempted: email,
      ip_address: req.ip,
      attempt_status: user ? 'attempt' : 'invalid_email',
      user_agent: req.headers['user-agent'],
      device_fingerprint: req.headers['x-device-fingerprint'] || 'unknown',
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      return res.status(423).json({
        error: 'Account is temporarily locked. Please try again later.',
        lockedUntil: user.locked_until,
      });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'Account is disabled. Contact support.' });
    }

    const isValidPassword = await passwordService.verify(user.password_hash, password);

    if (!isValidPassword) {
      const failedAttempts = (user.failed_login_attempts || 0) + 1;
      const updates = { failed_login_attempts: failedAttempts };

      if (failedAttempts >= 10) {
        const lockUntil = new Date();
        lockUntil.setMinutes(lockUntil.getMinutes() + 30);
        updates.locked_until = lockUntil;
      }

      await db('users').where({ id: user.id }).update(updates);

      await auditService.log({
        actorId: user.id,
        eventType: 'user.login_failed',
        eventStatus: 'failure',
        resourceType: 'user',
        resourceId: user.id,
        changes: { reason: 'invalid_password', attempt: failedAttempts },
        req,
      });

      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await db('users').where({ id: user.id }).update({
      failed_login_attempts: 0,
      locked_until: null,
      last_login_at: new Date(),
      last_login_ip: req.ip,
    });

    const userWithPerms = await tokenService.getUserWithPermissions(user.id);

    const deviceFingerprint = crypto.createHash('sha256')
      .update(req.ip + '-' + (req.headers['user-agent'] || 'unknown'))
      .digest('hex');

    const accessToken = tokenService.generateAccessToken(userWithPerms);
    const refreshToken = await tokenService.generateRefreshToken(
      userWithPerms, req.ip, req.headers['user-agent'] || 'unknown', deviceFingerprint
    );

    await auditService.log({
      actorId: user.id,
      actorRole: userWithPerms.roles?.[0]?.name,
      eventType: 'user.login',
      eventStatus: 'success',
      resourceType: 'user',
      resourceId: user.id,
      req,
    });

    res.cookie('refreshToken', refreshToken.rawToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/auth',
    });

    res.json({
      message: 'Login successful',
      accessToken,
      expiresIn: 900,
      user: {
        id: userWithPerms.id,
        email: userWithPerms.email,
        roles: userWithPerms.roles,
        permissions: userWithPerms.permissions,
      },
    });
  } catch (error) {
    logger.error('Login failed', { error: error.message });
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
}

async function refresh(req, res) {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const deviceFingerprint = crypto.createHash('sha256')
      .update(req.ip + '-' + (req.headers['user-agent'] || 'unknown'))
      .digest('hex');

    const result = await tokenService.rotateRefreshToken(tokenHash, req.ip, deviceFingerprint);

    if (!result.success) {
      res.clearCookie('refreshToken', { path: '/api/auth' });

      if (result.reason === 'token_theft_detected') {
        return res.status(403).json({
          error: 'Security alert: Session terminated due to suspicious activity. Please login again.',
        });
      }

      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/auth',
    });

    res.json({ accessToken: result.accessToken, expiresIn: 900 });
  } catch (error) {
    logger.error('Token refresh failed', { error: error.message });
    res.status(500).json({ error: 'Token refresh failed. Please try again.' });
  }
}

async function logout(req, res) {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (refreshToken) {
      const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await tokenService.revokeSession(tokenHash);
    }

    res.clearCookie('refreshToken', { path: '/api/auth' });
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Logout failed', { error: error.message });
    res.status(500).json({ error: 'Logout failed. Please try again.' });
  }
}

async function me(req, res) {
  try {
    const user = await tokenService.getUserWithPermissions(req.user.sub);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    logger.error('Get profile failed', { error: error.message });
    res.status(500).json({ error: 'Failed to get profile.' });
  }
}

/**
 * POST /api/v1/auth/verify-email
 */
async function verifyEmail(req, res) {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Token required' } });

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const verificationToken = await db('email_verification_tokens')
      .where({ token_hash: tokenHash, is_used: false })
      .where('expires_at', '>', new Date())
      .first();

    if (!verificationToken) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token' } });
    }

    await db.transaction(async (trx) => {
      await trx('email_verification_tokens').where({ id: verificationToken.id }).update({ is_used: true, used_at: new Date() });
      await trx('users').where({ id: verificationToken.user_id }).update({ is_verified: true, email_verified_at: new Date() });
    });

    res.json({ success: true, message: 'Email verified' });
  } catch (error) {
    logger.error('Email verification failed', { error: error.message });
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Verification failed' } });
  }
}

/**
 * POST /api/v1/auth/forgot-password
 */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    const user = await db('users').where({ email, deleted_at: null }).first();
    
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 1);

      await db('password_reset_tokens').insert({ user_id: user.id, token_hash: tokenHash, expires_at: expiresAt });
      logger.info('Password reset token generated', { userId: user.id, token: rawToken });
    }

    res.json({ success: true, message: 'If the email exists, a reset link has been sent.' });
  } catch (error) {
    logger.error('Forgot password failed', { error: error.message });
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

/**
 * POST /api/v1/auth/reset-password
 */
async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Token and password required' } });

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const resetToken = await db('password_reset_tokens')
      .where({ token_hash: tokenHash, is_used: false })
      .where('expires_at', '>', new Date())
      .first();

    if (!resetToken) return res.status(400).json({ success: false, error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token' } });

    const passwordHash = await passwordService.hash(password);

    await db.transaction(async (trx) => {
      await trx('password_reset_tokens').where({ id: resetToken.id }).update({ is_used: true, used_at: new Date() });
      await trx('users').where({ id: resetToken.user_id }).update({ password_hash: passwordHash, password_changed_at: new Date() });
    });

    await tokenService.revokeAllUserSessions(resetToken.user_id, 'password_reset');
    res.json({ success: true, message: 'Password reset successfully. Please login again.' });
  } catch (error) {
    logger.error('Password reset failed', { error: error.message });
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Reset failed' } });
  }
}

async function updateProfile(req, res) {
  try {
    const updates = {};
    if (req.body.fullName) updates.full_name_encrypted = encryption.encrypt(req.body.fullName);
    if (req.body.phone) updates.phone_encrypted = encryption.encrypt(req.body.phone);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'No fields to update' } });
    }
    await db('users').where({ id: req.user.sub }).update(updates);
    res.json({ success: true, message: 'Profile updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to update profile' } });
  }
}
module.exports = { register, login, refresh, logout, me, verifyEmail, forgotPassword, resetPassword, updateProfile };


