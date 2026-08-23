exports.up = async function(knex) {
  // Chart of Accounts
  await knex.schema.createTable('chart_of_accounts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('code', 20).notNullable().unique();
    table.string('name', 200).notNullable();
    table.string('type', 20).notNullable();
    table.string('category', 20);
    table.boolean('is_active').defaultTo(true);
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });
  await knex.schema.raw("ALTER TABLE chart_of_accounts ADD CONSTRAINT chk_account_type CHECK (type IN ('asset', 'liability', 'equity', 'revenue', 'expense'))");

  // Journal Entries
  await knex.schema.createTable('journal_entries', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('entry_number', 30).notNullable().unique();
    table.date('entry_date').notNullable();
    table.text('description');
    table.string('status', 20).defaultTo('draft');
    table.uuid('created_by').references('id').inTable('users');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('journal_entry_lines', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('journal_entry_id').notNullable().references('id').inTable('journal_entries').onDelete('CASCADE');
    table.uuid('account_id').notNullable().references('id').inTable('chart_of_accounts');
    table.decimal('debit', 15, 2).defaultTo(0);
    table.decimal('credit', 15, 2).defaultTo(0);
    table.text('description');
  });

  // Fixed Assets
  await knex.schema.createTable('fixed_assets', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('asset_number', 30).notNullable().unique();
    table.string('name', 200).notNullable();
    table.decimal('cost', 15, 2).notNullable();
    table.date('purchase_date');
    table.integer('useful_life_years').defaultTo(5);
    table.decimal('salvage_value', 15, 2).defaultTo(0);
    table.decimal('accumulated_depreciation', 15, 2).defaultTo(0);
    table.string('status', 20).defaultTo('active');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Budgets
  await knex.schema.createTable('budgets', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('period', 20).notNullable();
    table.decimal('amount', 15, 2).notNullable();
    table.date('start_date');
    table.date('end_date');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('budget_lines', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('budget_id').notNullable().references('id').inTable('budgets').onDelete('CASCADE');
    table.uuid('account_id').references('id').inTable('chart_of_accounts');
    table.decimal('budgeted_amount', 15, 2).notNullable();
    table.decimal('actual_amount', 15, 2).defaultTo(0);
  });

  // Bank Reconciliation
  await knex.schema.createTable('bank_reconciliations', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('bank_name', 100);
    table.string('account_number', 50);
    table.date('reconciliation_date');
    table.decimal('bank_balance', 15, 2);
    table.decimal('book_balance', 15, 2);
    table.decimal('difference', 15, 2);
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('bank_reconciliations');
  await knex.schema.dropTableIfExists('budget_lines');
  await knex.schema.dropTableIfExists('budgets');
  await knex.schema.dropTableIfExists('fixed_assets');
  await knex.schema.dropTableIfExists('journal_entry_lines');
  await knex.schema.dropTableIfExists('journal_entries');
  await knex.schema.dropTableIfExists('chart_of_accounts');
};
