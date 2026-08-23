exports.up = async function(knex) {
  // Organizations (tenants)
  await knex.schema.createTable('organizations', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('slug', 100).notNullable().unique();
    table.string('email', 255);
    table.string('phone', 50);
    table.string('country', 100);
    table.string('timezone', 50).defaultTo('UTC');
    table.string('currency', 3).defaultTo('USD');
    table.boolean('is_active').defaultTo(true);
    table.jsonb('settings');
    table.timestamp('trial_ends_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Organization members
  await knex.schema.createTable('organization_members', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('organization_id').notNullable().references('id').inTable('organizations').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('role', 30).defaultTo('member');
    table.timestamp('joined_at', { useTz: true }).defaultTo(knex.fn.now());
    table.unique(['organization_id', 'user_id']);
  });

  await knex.schema.raw("ALTER TABLE organization_members ADD CONSTRAINT chk_member_role CHECK (role IN ('owner', 'admin', 'manager', 'member'))");

  // Subscription plans
  await knex.schema.createTable('plans', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable();
    table.string('slug', 50).notNullable().unique();
    table.text('description');
    table.decimal('monthly_price', 10, 2);
    table.decimal('annual_price', 10, 2);
    table.jsonb('limits');
    table.jsonb('features');
    table.boolean('is_active').defaultTo(true);
    table.integer('sort_order').defaultTo(0);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Subscriptions
  await knex.schema.createTable('subscriptions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('organization_id').notNullable().references('id').inTable('organizations').onDelete('CASCADE');
    table.uuid('plan_id').notNullable().references('id').inTable('plans').onDelete('RESTRICT');
    table.string('status', 20).defaultTo('active');
    table.timestamp('starts_at', { useTz: true });
    table.timestamp('ends_at', { useTz: true });
    table.timestamp('trial_ends_at', { useTz: true });
    table.timestamp('cancelled_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw("ALTER TABLE subscriptions ADD CONSTRAINT chk_subscription_status CHECK (status IN ('active', 'past_due', 'cancelled', 'expired', 'trial'))");

  // Feature flags
  await knex.schema.createTable('feature_flags', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('key', 100).notNullable().unique();
    table.string('name', 200).notNullable();
    table.text('description');
    table.boolean('enabled_globally').defaultTo(false);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Organization feature flags
  await knex.schema.createTable('organization_features', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('organization_id').notNullable().references('id').inTable('organizations').onDelete('CASCADE');
    table.uuid('feature_id').notNullable().references('id').inTable('feature_flags').onDelete('CASCADE');
    table.boolean('is_enabled').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.unique(['organization_id', 'feature_id']);
  });

  // Add organization_id to core tables
  const tables = ['stores', 'products', 'orders', 'users', 'categories', 'inventory', 'adverts', 'promotions'];
  for (const table of tables) {
    await knex.schema.alterTable(table, (t) => {
      t.uuid('organization_id').references('id').inTable('organizations');
    });
  }

  // Seed default plan
  await knex('plans').insert([
    {
      name: 'Starter',
      slug: 'starter',
      description: 'For small furniture shops. Up to 2 stores, 500 products.',
      monthly_price: 99,
      annual_price: 990,
      limits: JSON.stringify({ stores: 2, users: 5, products: 500, orders: 1000 }),
      features: JSON.stringify(['pos', 'inventory', 'basic_reports']),
      sort_order: 1,
    },
    {
      name: 'Professional',
      slug: 'professional',
      description: 'For growing businesses. Up to 10 stores, unlimited products.',
      monthly_price: 299,
      annual_price: 2990,
      limits: JSON.stringify({ stores: 10, users: 50, products: -1, orders: -1 }),
      features: JSON.stringify(['pos', 'inventory', 'advanced_reports', 'analytics', 'multi_currency']),
      sort_order: 2,
    },
    {
      name: 'Enterprise',
      slug: 'enterprise',
      description: 'For large chains. Unlimited everything.',
      monthly_price: 999,
      annual_price: 9990,
      limits: JSON.stringify({ stores: -1, users: -1, products: -1, orders: -1 }),
      features: JSON.stringify(['pos', 'inventory', 'advanced_reports', 'analytics', 'multi_currency', 'api_access', 'white_label', 'priority_support']),
      sort_order: 3,
    },
  ]);

  // Seed feature flags
  const features = [
    { key: 'multi_currency', name: 'Multi-Currency Support', description: 'Accept payments in multiple currencies' },
    { key: 'advanced_analytics', name: 'Advanced Analytics', description: 'Detailed sales reports and charts' },
    { key: 'api_access', name: 'API Access', description: 'Access system via REST API' },
    { key: 'white_label', name: 'White Label', description: 'Remove FurniShop branding' },
    { key: 'stock_transfers', name: 'Stock Transfers', description: 'Transfer stock between stores' },
    { key: 'purchase_orders', name: 'Purchase Orders', description: 'Supplier purchase order management' },
    { key: 'refunds', name: 'Refund Processing', description: 'Process customer refunds' },
  ];
  await knex('feature_flags').insert(features);
};

exports.down = async function(knex) {
  const tables = ['stores', 'products', 'orders', 'users', 'categories', 'inventory', 'adverts', 'promotions'];
  for (const table of tables) {
    await knex.schema.alterTable(table, (t) => { t.dropColumn('organization_id'); });
  }
  await knex.schema.dropTableIfExists('organization_features');
  await knex.schema.dropTableIfExists('feature_flags');
  await knex.schema.dropTableIfExists('subscriptions');
  await knex.schema.dropTableIfExists('plans');
  await knex.schema.dropTableIfExists('organization_members');
  await knex.schema.dropTableIfExists('organizations');
};
