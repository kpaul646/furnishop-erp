exports.up = async function(knex) {
  await knex.schema.createTable('orders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('order_number', 20).notNullable().unique();
    table.uuid('customer_id').notNullable().references('id').inTable('users').onDelete('RESTRICT');
    table.uuid('store_id').notNullable().references('id').inTable('stores').onDelete('RESTRICT');
    table.string('status', 30).notNullable().defaultTo('pending');
    table.decimal('subtotal', 12, 2).notNullable();
    table.decimal('tax', 12, 2).defaultTo(0);
    table.decimal('discount', 12, 2).defaultTo(0);
    table.decimal('total', 12, 2).notNullable();
    table.string('payment_status', 20).defaultTo('pending');
    table.string('payment_method', 30);
    table.text('notes');
    table.text('shipping_address_encrypted');
    table.string('delivery_status', 20).defaultTo('pending');
    table.uuid('delivery_person_id').references('id').inTable('users');
    table.timestamp('delivery_date', { useTz: true });
    table.uuid('created_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('order_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('order_id').notNullable().references('id').inTable('orders').onDelete('CASCADE');
    table.uuid('product_id').notNullable().references('id').inTable('products').onDelete('RESTRICT');
    table.string('product_name').notNullable();
    table.string('product_sku').notNullable();
    table.integer('quantity').notNullable();
    table.decimal('unit_price', 12, 2).notNullable();
    table.decimal('total_price', 12, 2).notNullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('order_status_history', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('order_id').notNullable().references('id').inTable('orders').onDelete('CASCADE');
    table.string('status', 30).notNullable();
    table.string('note');
    table.uuid('changed_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('payments', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('order_id').notNullable().references('id').inTable('orders').onDelete('CASCADE');
    table.decimal('amount', 12, 2).notNullable();
    table.string('payment_method', 30).notNullable();
    table.string('transaction_id');
    table.string('status', 20).defaultTo('pending');
    table.text('notes');
    table.uuid('received_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('payments');
  await knex.schema.dropTableIfExists('order_status_history');
  await knex.schema.dropTableIfExists('order_items');
  await knex.schema.dropTableIfExists('orders');
};