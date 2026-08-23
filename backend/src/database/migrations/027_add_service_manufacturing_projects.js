exports.up = async function(knex) {
  // Cases
  await knex.schema.createTable('cases', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('case_number', 30).notNullable().unique();
    table.string('subject', 200).notNullable();
    table.text('description');
    table.string('priority', 20).defaultTo('normal');
    table.string('status', 20).defaultTo('new');
    table.uuid('customer_id').references('id').inTable('users');
    table.uuid('assigned_to').references('id').inTable('users');
    table.uuid('order_id').references('id').inTable('orders');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('knowledge_articles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('title', 200).notNullable();
    table.text('content');
    table.string('category', 100);
    table.integer('views').defaultTo(0);
    table.boolean('is_published').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Manufacturing
  await knex.schema.createTable('boms', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('bom_number', 30).notNullable().unique();
    table.string('name', 200).notNullable();
    table.uuid('product_id').references('id').inTable('products');
    table.integer('quantity_to_produce').defaultTo(1);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('bom_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('bom_id').notNullable().references('id').inTable('boms').onDelete('CASCADE');
    table.uuid('component_product_id').references('id').inTable('products');
    table.decimal('quantity', 10, 2).notNullable();
  });

  await knex.schema.createTable('production_orders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('production_number', 30).notNullable().unique();
    table.uuid('bom_id').references('id').inTable('boms');
    table.integer('quantity').notNullable();
    table.string('status', 20).defaultTo('planned');
    table.date('start_date');
    table.date('completion_date');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Field Service
  await knex.schema.createTable('work_orders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('work_order_number', 30).notNullable().unique();
    table.string('description', 500);
    table.uuid('order_id').references('id').inTable('orders');
    table.uuid('technician_id').references('id').inTable('users');
    table.string('status', 20).defaultTo('scheduled');
    table.date('scheduled_date');
    table.timestamp('completed_at', { useTz: true });
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Projects
  await knex.schema.createTable('projects', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('project_number', 30).notNullable().unique();
    table.string('name', 200).notNullable();
    table.text('description');
    table.date('start_date');
    table.date('end_date');
    table.decimal('budget', 15, 2);
    table.string('status', 20).defaultTo('planned');
    table.uuid('manager_id').references('id').inTable('users');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('project_tasks', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('project_id').notNullable().references('id').inTable('projects').onDelete('CASCADE');
    table.string('name', 200).notNullable();
    table.string('status', 20).defaultTo('todo');
    table.date('due_date');
    table.uuid('assigned_to').references('id').inTable('users');
    table.integer('completion_percentage').defaultTo(0);
  });

  await knex.schema.createTable('timesheets', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users');
    table.uuid('project_id').references('id').inTable('projects');
    table.uuid('task_id').references('id').inTable('project_tasks');
    table.date('work_date').notNullable();
    table.decimal('hours', 5, 2).notNullable();
    table.text('description');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // BI
  await knex.schema.createTable('saved_reports', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('type', 50);
    table.jsonb('config');
    table.uuid('created_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('kpi_definitions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('description');
    table.string('calculation', 200);
    table.decimal('target_value', 15, 2);
    table.string('period', 20);
    table.uuid('organization_id').references('id').inTable('organizations');
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('kpi_definitions');
  await knex.schema.dropTableIfExists('saved_reports');
  await knex.schema.dropTableIfExists('timesheets');
  await knex.schema.dropTableIfExists('project_tasks');
  await knex.schema.dropTableIfExists('projects');
  await knex.schema.dropTableIfExists('work_orders');
  await knex.schema.dropTableIfExists('production_orders');
  await knex.schema.dropTableIfExists('bom_items');
  await knex.schema.dropTableIfExists('boms');
  await knex.schema.dropTableIfExists('knowledge_articles');
  await knex.schema.dropTableIfExists('cases');
};
