const Joi = require('joi');

const assignRoleSchema = Joi.object({
  roleName: Joi.string().valid('super_admin', 'regional_manager', 'store_manager', 'sales_associate', 'delivery_personnel', 'customer').required(),
  storeId: Joi.string().uuid().optional().allow(null),
});

module.exports = { assignRoleSchema };
