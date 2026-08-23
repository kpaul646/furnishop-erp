exports.up = async function(knex) {
  await knex.schema.createTable('categories', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable().unique();
    table.string('slug', 100).notNullable().unique();
    table.text('description');
    table.string('image_url');
    table.uuid('parent_id').references('id').inTable('categories').onDelete('SET NULL');
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('products', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('sku', 50).notNullable().unique();
    table.string('name', 200).notNullable();
    table.string('slug', 200).notNullable().unique();
    table.text('description');
    table.uuid('category_id').references('id').inTable('categories').onDelete('SET NULL');
    table.decimal('cost_price', 12, 2).notNullable();
    table.decimal('selling_price', 12, 2).notNullable();
    table.string('unit', 20).defaultTo('piece');
    table.string('dimensions', 100);
    table.string('material', 100);
    table.string('color', 100);
    table.jsonb('images');
    table.jsonb('attributes');
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_featured').defaultTo(false);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('inventory', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('product_id').notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.uuid('store_id').notNullable().references('id').inTable('stores').onDelete('CASCADE');
    table.integer('quantity').notNullable().defaultTo(0);
    table.integer('reorder_level').defaultTo(5);
    table.integer('reorder_quantity').defaultTo(10);
    table.string('location_in_store', 100);
    table.timestamp('last_restock_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
    table.unique(['product_id', 'store_id']);
  });

  await knex.schema.createTable('inventory_transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('inventory_id').notNullable().references('id').inTable('inventory').onDelete('CASCADE');
    table.string('transaction_type', 20).notNullable();
    table.integer('quantity').notNullable();
    table.integer('balance_after').notNullable();
    table.string('reference_type', 50);
    table.string('reference_id');
    table.text('notes');
    table.uuid('performed_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('inventory_transactions');
  await knex.schema.dropTableIfExists('inventory');
  await knex.schema.dropTableIfExists('products');
  await knex.schema.dropTableIfExists('categories');
};