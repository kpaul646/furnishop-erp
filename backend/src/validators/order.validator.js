const Joi = require('joi');

const createOrderSchema = Joi.object({
  customerId: Joi.string().uuid().required(),
  storeId: Joi.string().uuid().required(),
  items: Joi.array().items(Joi.object({
    productId: Joi.string().uuid().required(),
    quantity: Joi.number().integer().min(1).max(100).required(),
  })).min(1).max(50).required(),
  shippingAddress: Joi.string().max(500).optional().allow('', null),
  notes: Joi.string().max(1000).optional().allow('', null),
  paymentMethod: Joi.string().valid('mpesa', 'cash', 'card', 'bank_transfer').optional(),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled').required(),
  note: Joi.string().max(500).optional().allow('', null),
});

const recordPaymentSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
  paymentMethod: Joi.string().valid('mpesa', 'cash', 'card', 'bank_transfer').required(),
  transactionId: Joi.string().max(255).optional().allow('', null),
  notes: Joi.string().max(500).optional().allow('', null),
});

const orderQuerySchema = Joi.object({
  status: Joi.string().valid('pending', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled').optional(),
  storeId: Joi.string().uuid().optional(),
  customerId: Joi.string().uuid().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = { createOrderSchema, updateStatusSchema, recordPaymentSchema, orderQuerySchema };
