exports.up = async function(knex) {
  // Inventory: quantity cannot be negative
  await knex.schema.raw('ALTER TABLE inventory ADD CONSTRAINT chk_inventory_quantity CHECK (quantity >= 0)');
  
  // Products: selling price must be positive
  await knex.schema.raw('ALTER TABLE products ADD CONSTRAINT chk_products_price CHECK (selling_price > 0 AND cost_price >= 0)');
  
  // Orders: total must be non-negative
  await knex.schema.raw('ALTER TABLE orders ADD CONSTRAINT chk_orders_total CHECK (total >= 0)');
  
  // Order items: quantity and price must be positive
  await knex.schema.raw('ALTER TABLE order_items ADD CONSTRAINT chk_order_items_qty CHECK (quantity > 0)');
  await knex.schema.raw('ALTER TABLE order_items ADD CONSTRAINT chk_order_items_price CHECK (unit_price >= 0 AND total_price >= 0)');
  
  // Payments: amount must be positive
  await knex.schema.raw('ALTER TABLE payments ADD CONSTRAINT chk_payments_amount CHECK (amount > 0)');
  
  // Promotions: either discount_percent or discount_amount, not both
  await knex.schema.raw('ALTER TABLE promotions ADD CONSTRAINT chk_promotions_discount CHECK (discount_percent IS NULL OR discount_amount IS NULL OR (discount_percent IS NOT NULL AND discount_amount IS NOT NULL))');
  
  // User roles: hierarchy level must be non-negative
  await knex.schema.raw('ALTER TABLE roles ADD CONSTRAINT chk_roles_hierarchy CHECK (hierarchy_level >= 0)');
  
  // Sessions: expiry must be after creation
  await knex.schema.raw('ALTER TABLE sessions ADD CONSTRAINT chk_sessions_expiry CHECK (expires_at > created_at)');
};

exports.down = async function(knex) {
  await knex.schema.raw('ALTER TABLE inventory DROP CONSTRAINT IF EXISTS chk_inventory_quantity');
  await knex.schema.raw('ALTER TABLE products DROP CONSTRAINT IF EXISTS chk_products_price');
  await knex.schema.raw('ALTER TABLE orders DROP CONSTRAINT IF EXISTS chk_orders_total');
  await knex.schema.raw('ALTER TABLE order_items DROP CONSTRAINT IF EXISTS chk_order_items_qty');
  await knex.schema.raw('ALTER TABLE order_items DROP CONSTRAINT IF EXISTS chk_order_items_price');
  await knex.schema.raw('ALTER TABLE payments DROP CONSTRAINT IF EXISTS chk_payments_amount');
  await knex.schema.raw('ALTER TABLE promotions DROP CONSTRAINT IF EXISTS chk_promotions_discount');
  await knex.schema.raw('ALTER TABLE roles DROP CONSTRAINT IF EXISTS chk_roles_hierarchy');
  await knex.schema.raw('ALTER TABLE sessions DROP CONSTRAINT IF EXISTS chk_sessions_expiry');
};
