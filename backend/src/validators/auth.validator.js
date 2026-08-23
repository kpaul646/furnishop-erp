const Joi = require('joi');

const registerSchema = Joi.object({
  email: Joi.string().email().max(255).required(),
  password: Joi.string().min(12).max(128)
    .pattern(/[A-Z]/, 'uppercase')
    .pattern(/[a-z]/, 'lowercase')
    .pattern(/[0-9]/, 'number')
    .pattern(/[!@#$%^&*(),.?\":{}|<>]/, 'special')
    .required()
    .messages({
      'string.pattern.name': 'Password must contain at least one {#name} character',
    }),
  fullName: Joi.string().min(2).max(200).required(),
  phone: Joi.string().pattern(/^\+?[0-9]{7,15}$/).optional().allow('', null),
});

const loginSchema = Joi.object({
  email: Joi.string().email().max(255).required(),
  password: Joi.string().required(),
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().optional(),
});

const passwordResetRequestSchema = Joi.object({
  email: Joi.string().email().max(255).required(),
});

const passwordResetSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(12).max(128)
    .pattern(/[A-Z]/, 'uppercase')
    .pattern(/[a-z]/, 'lowercase')
    .pattern(/[0-9]/, 'number')
    .pattern(/[!@#$%^&*(),.?\":{}|<>]/, 'special')
    .required(),
});

module.exports = { registerSchema, loginSchema, refreshSchema, passwordResetRequestSchema, passwordResetSchema };
