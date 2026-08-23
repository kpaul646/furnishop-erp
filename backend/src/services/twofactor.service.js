const crypto = require('crypto');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const db = require('../config/database');
const logger = require('../utils/logger');

class TwoFactorService {
  generateSecret() {
    return speakeasy.generateSecret({ length: 20, name: 'FurniShop' });
  }

  async generateQRCode(secret) {
    return QRCode.toDataURL(secret.otpauth_url);
  }

  verifyToken(secret, token) {
    return speakeasy.totp.verify({
      secret: secret.base32,
      encoding: 'base32',
      token: token,
      window: 1,
    });
  }

  generateRecoveryCodes() {
    const codes = [];
    for (let i = 0; i < 8; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }

  async setupForUser(userId) {
    const secret = this.generateSecret();
    const qrCode = await this.generateQRCode(secret);
    const recoveryCodes = this.generateRecoveryCodes();

    await db('users').where({ id: userId }).update({
      mfa_secret_encrypted: secret.base32,
      mfa_recovery_codes_encrypted: recoveryCodes,
      mfa_enabled: true,
    });

    return { secret: secret.base32, qrCode, recoveryCodes };
  }

  async verifyAndEnable(userId, token) {
    const user = await db('users').where({ id: userId }).first();
    if (!user?.mfa_secret_encrypted) return { success: false, error: '2FA not set up' };

    const isValid = this.verifyToken({ base32: user.mfa_secret_encrypted }, token);
    if (!isValid) return { success: false, error: 'Invalid token' };

    return { success: true, message: '2FA enabled' };
  }

  async verifyLogin(userId, token) {
    const user = await db('users').where({ id: userId }).first();
    if (!user?.mfa_enabled) return { success: true }; // 2FA not required

    const isValid = this.verifyToken({ base32: user.mfa_secret_encrypted }, token);
    if (!isValid) {
      logger.warn('2FA verification failed', { userId });
      return { success: false, error: 'Invalid 2FA code' };
    }

    return { success: true };
  }
}

module.exports = new TwoFactorService();
