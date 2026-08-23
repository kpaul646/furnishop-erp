const argon2 = require('argon2');
const crypto = require('crypto');

class PasswordService {
  constructor() {
    this.options = {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
      hashLength: 32,
    };
  }

  async hash(password) {
    const salt = crypto.randomBytes(32);
    return argon2.hash(password, { ...this.options, salt });
  }

  async verify(hash, password) {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  async isPwned(password) {
    try {
      const sha1 = crypto.createHash('sha1').update(password).digest('hex').toUpperCase();
      const prefix = sha1.substring(0, 5);
      const suffix = sha1.substring(5);
      const response = await fetch('https://api.pwnedpasswords.com/range/' + prefix, {
        headers: { 'User-Agent': 'Furniture-Management-System' },
      });
      const text = await response.text();
      return text.split('\n').some(line => line.startsWith(suffix));
    } catch {
      return false;
    }
  }

  validateStrength(password) {
    const checks = {
      minLength: password.length >= 12,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecial: /[!@#\$%^&*(),.?\":{}|<>]/.test(password),
    };
    const passed = Object.values(checks).filter(Boolean).length;
    return { isValid: passed >= 5, checks, score: passed };
  }
}

module.exports = new PasswordService();
