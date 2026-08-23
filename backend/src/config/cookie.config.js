/**
 * Secure cookie configuration for refresh tokens.
 * 
 * Production: httpOnly, secure, sameSite=Strict
 * Development: httpOnly, sameSite=Lax (since localhost may not have HTTPS)
 */
const cookieConfig = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  path: '/api/v1/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

/**
 * Clear cookie configuration
 */
const clearCookieConfig = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  path: '/api/v1/auth',
};

module.exports = { cookieConfig, clearCookieConfig };
