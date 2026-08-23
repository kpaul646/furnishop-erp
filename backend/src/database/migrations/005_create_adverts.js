exports.up = async function(knex) {
  await knex.schema.createTable('adverts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('title', 200).notNullable();
    table.string('type', 30).notNullable();
    table.text('content');
    table.string('image_url');
    table.string('target_url');
    table.string('placement', 50).notNullable();
    table.integer('priority').defaultTo(0);
    table.timestamp('start_date', { useTz: true });
    table.timestamp('end_date', { useTz: true });
    table.boolean('is_active').defaultTo(true);
    table.uuid('created_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('promotions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('type', 30).notNullable();
    table.decimal('discount_percent', 5, 2);
    table.decimal('discount_amount', 12, 2);
    table.uuid('category_id').references('id').inTable('categories').onDelete('SET NULL');
    table.uuid('product_id').references('id').inTable('products').onDelete('SET NULL');
    table.timestamp('start_date', { useTz: true });
    table.timestamp('end_date', { useTz: true });
    table.boolean('is_active').defaultTo(true);
    table.uuid('created_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('promotions');
  await knex.schema.dropTableIfExists('adverts');
};