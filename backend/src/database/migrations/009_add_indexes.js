exports.up = async function(knex) {
  // Products - frequently searched/filtered
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured) WHERE is_featured = true');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active) WHERE is_active = true');
  
  // Orders - frequently queried
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(created_at DESC)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_store_date ON orders(store_id, created_at DESC)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_customer_date ON orders(customer_id, created_at DESC)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_orders_status_date ON orders(status, created_at DESC)');
  
  // Order items
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id)');
  
  // Inventory
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_inventory_store ON inventory(store_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_inventory_product_store ON inventory(product_id, store_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_inventory_low_stock ON inventory(quantity) WHERE quantity <= 5 AND quantity > 0');
  
  // Payments
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id)');
  
  // Sessions
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(refresh_token_hash)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_sessions_user_valid ON sessions(user_id, is_valid)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_sessions_family ON sessions(token_family)');
  
  // User roles
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_user_roles_store ON user_roles(store_id)');
  
  // Audit logs
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_audit_date ON audit_logs(created_at DESC)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_audit_actor_date ON audit_logs(actor_id, created_at DESC)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_audit_event ON audit_logs(event_type, created_at DESC)');
  
  // Adverts
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_adverts_active ON adverts(is_active) WHERE is_active = true');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_adverts_placement ON adverts(placement)');
  
  // Promotions
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_promotions_active ON promotions(is_active) WHERE is_active = true');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_promotions_product ON promotions(product_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_promotions_category ON promotions(category_id)');
  
  // Login attempts
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_login_attempts_email ON login_attempts(email_attempted, created_at DESC)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON login_attempts(ip_address, created_at DESC)');
  
  // Verification tokens
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_verification_token ON verification_tokens(token_hash) WHERE is_used = false');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_email_verify_token ON email_verification_tokens(token_hash) WHERE is_used = false');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_password_reset_token ON password_reset_tokens(token_hash) WHERE is_used = false');
};

exports.down = async function(knex) {
  // Drop all indexes created above
  const indexes = [
    'idx_products_sku', 'idx_products_slug', 'idx_products_category', 'idx_products_featured', 'idx_products_active',
    'idx_orders_number', 'idx_orders_customer', 'idx_orders_store', 'idx_orders_status', 'idx_orders_date',
    'idx_orders_store_date', 'idx_orders_customer_date', 'idx_orders_status_date',
    'idx_order_items_order', 'idx_order_items_product',
    'idx_inventory_product', 'idx_inventory_store', 'idx_inventory_product_store', 'idx_inventory_low_stock',
    'idx_payments_order',
    'idx_sessions_token_hash', 'idx_sessions_user_valid', 'idx_sessions_family',
    'idx_user_roles_user', 'idx_user_roles_store',
    'idx_audit_date', 'idx_audit_actor_date', 'idx_audit_event',
    'idx_adverts_active', 'idx_adverts_placement',
    'idx_promotions_active', 'idx_promotions_product', 'idx_promotions_category',
    'idx_login_attempts_email', 'idx_login_attempts_ip',
    'idx_verification_token', 'idx_email_verify_token', 'idx_password_reset_token',
  ];
  
  for (const idx of indexes) {
    await knex.schema.raw('DROP INDEX IF EXISTS ' + idx);
  }
};
