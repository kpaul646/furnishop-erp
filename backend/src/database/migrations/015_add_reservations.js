exports.up = async function(knex) {
  await knex.schema.createTable('inventory_reservations', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.uuid('store_id').notNullable().references('id').inTable('stores').onDelete('CASCADE');
    table.uuid('order_id').references('id').inTable('orders').onDelete('SET NULL');
    table.uuid('user_id').references('id').inTable('users');
    table.integer('quantity').notNullable();
    table.string('session_id', 255);
    table.timestamp('expires_at', { useTz: true }).notNullable();
    table.string('status', 20).defaultTo('active');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw("ALTER TABLE inventory_reservations ADD CONSTRAINT chk_reservation_qty CHECK (quantity > 0)");
  await knex.schema.raw("ALTER TABLE inventory_reservations ADD CONSTRAINT chk_reservation_status CHECK (status IN ('active', 'confirmed', 'expired', 'cancelled'))");
  
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_reservations_product ON inventory_reservations(product_id, store_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_reservations_expiry ON inventory_reservations(expires_at) WHERE status = \'active\'');
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('inventory_reservations');
};
