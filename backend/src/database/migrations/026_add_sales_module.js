exports.up = async function(knex) {
  await knex.schema.createTable('leads', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('lead_number', 30).notNullable().unique();
    table.string('first_name', 100);
    table.string('last_name', 100);
    table.string('company_name', 200);
    table.string('phone', 50);
    table.string('email', 255);
    table.string('source', 50);
    table.string('status', 20).defaultTo('new');
    table.uuid('assigned_to').references('id').inTable('users');
    table.text('notes');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('opportunities', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('opportunity_number', 30).notNullable().unique();
    table.string('name', 200).notNullable();
    table.uuid('customer_id').references('id').inTable('users');
    table.uuid('lead_id').references('id').inTable('leads');
    table.string('stage', 20).defaultTo('qualification');
    table.decimal('estimated_value', 15, 2);
    table.integer('probability', 3).defaultTo(20);
    table.date('expected_close_date');
    table.uuid('assigned_to').references('id').inTable('users');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('price_lists', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('currency', 3).defaultTo('KES');
    table.boolean('is_active').defaultTo(true);
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('price_list_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('price_list_id').notNullable().references('id').inTable('price_lists').onDelete('CASCADE');
    table.uuid('product_id').notNullable().references('id').inTable('products');
    table.decimal('price', 15, 2).notNullable();
  });

  await knex.schema.createTable('campaigns', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('type', 50);
    table.date('start_date');
    table.date('end_date');
    table.decimal('budget', 15, 2);
    table.string('status', 20).defaultTo('planned');
    table.text('description');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('commissions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users');
    table.uuid('order_id').references('id').inTable('orders');
    table.decimal('amount', 15, 2).notNullable();
    table.string('status', 20).defaultTo('pending');
    table.date('payment_date');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('commissions');
  await knex.schema.dropTableIfExists('campaigns');
  await knex.schema.dropTableIfExists('price_list_items');
  await knex.schema.dropTableIfExists('price_lists');
  await knex.schema.dropTableIfExists('opportunities');
  await knex.schema.dropTableIfExists('leads');
};
