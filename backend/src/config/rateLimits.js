const rateLimit = require('express-rate-limit');

const rateLimits = {
  login: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many login attempts' } },
  }),
  register: rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many registrations' } },
  }),
  api: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5000,
    message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many requests' } },
  }),
  payment: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: { success: false, error: { code: 'RATE_LIMIT', message: 'Too many payment attempts' } },
  }),
};

module.exports = rateLimits;
