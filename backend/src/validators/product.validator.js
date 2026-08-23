const Joi = require('joi');

const createProductSchema = Joi.object({
  sku: Joi.string().min(2).max(50).required(),
  name: Joi.string().min(2).max(200).required(),
  description: Joi.string().max(5000).optional().allow('', null),
  categoryId: Joi.string().uuid().optional().allow('').allow('', null),
  costPrice: Joi.number().positive().precision(2).required(),
  sellingPrice: Joi.number().positive().precision(2).required(),
  unit: Joi.string().max(20).default('piece'),
  dimensions: Joi.string().max(100).optional().allow('', null),
  material: Joi.string().max(100).optional().allow('', null),
  color: Joi.string().max(100).optional().allow('', null),
  images: Joi.array().items(Joi.string()).max(10).optional(),
  attributes: Joi.object().optional(),
  isFeatured: Joi.boolean().default(false),
});

const updateProductSchema = Joi.object({
  sku: Joi.string().min(2).max(50).optional(),
  name: Joi.string().min(2).max(200).optional(),
  description: Joi.string().max(5000).optional().allow('', null),
  categoryId: Joi.string().uuid().optional().allow('').allow('', null),
  costPrice: Joi.number().positive().precision(2).optional(),
  sellingPrice: Joi.number().positive().precision(2).optional(),
  unit: Joi.string().max(20).optional(),
  dimensions: Joi.string().max(100).optional().allow('', null),
  material: Joi.string().max(100).optional().allow('', null),
  color: Joi.string().max(100).optional().allow('', null),
  images: Joi.array().items(Joi.string()).max(10).optional(),
  attributes: Joi.object().optional(),
  isFeatured: Joi.boolean().optional().allow(''),
  isActive: Joi.boolean().optional(),
}).min(1);

const addInventorySchema = Joi.object({
  storeId: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(0).required(),
  locationInStore: Joi.string().max(100).optional().allow('', null),
  reorderLevel: Joi.number().integer().min(0).optional(),
  reorderQuantity: Joi.number().integer().min(1).optional(),
});

const productQuerySchema = Joi.object({
  categoryId: Joi.string().uuid().optional().allow(''),
  isFeatured: Joi.boolean().optional().allow(''),
  search: Joi.string().max(100).optional().allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().valid('price_asc', 'price_desc', 'newest', 'name').optional(),
});

module.exports = { createProductSchema, updateProductSchema, addInventorySchema, productQuerySchema };

