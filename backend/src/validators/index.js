const Joi = require('joi');

class ValidationError extends Error {
  constructor(message, details) {
    super(message);
    this.name = 'ValidationError';
    this.details = details;
  }
}

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
      allowUnknown: false,
    });

    if (error) {
      const details = error.details.map(d => ({
        field: d.path.join('.'),
        message: d.message,
      }));

      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details,
          requestId: req.requestId,
        },
      });
    }

    req[source] = value;
    next();
  };
}

// Common validation schemas
const email = Joi.string().email().max(255).required();
const password = Joi.string().min(12).max(128).required();
const uuid = Joi.string().uuid().required();
const page = Joi.number().integer().min(1).default(1);
const limit = Joi.number().integer().min(1).max(100).default(20);
const money = Joi.number().positive().precision(2).required();

module.exports = { validate, ValidationError, email, password, uuid, page, limit, money };
