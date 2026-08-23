const Joi = require('joi');

const createStoreSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  code: Joi.string().min(2).max(20).pattern(/^[A-Z0-9-]+$/).required(),
  address: Joi.string().max(500).required(),
  phone: Joi.string().pattern(/^\+?[0-9]{7,15}$/).optional().allow('', null),
  region: Joi.string().max(100).optional().allow('', null),
});

const updateStoreSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  address: Joi.string().max(500).optional(),
  phone: Joi.string().pattern(/^\+?[0-9]{7,15}$/).optional().allow('', null),
  region: Joi.string().max(100).optional().allow('', null),
  is_active: Joi.boolean().optional(),
}).min(1);

const assignStaffSchema = Joi.object({
  userId: Joi.string().uuid().required(),
  roleName: Joi.string().valid('super_admin', 'regional_manager', 'store_manager', 'sales_associate', 'delivery_personnel', 'customer').required(),
});

module.exports = { createStoreSchema, updateStoreSchema, assignStaffSchema };
