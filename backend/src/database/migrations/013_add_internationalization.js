exports.up = async function(knex) {
  // Countries
  await knex.schema.createTable('countries', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable().unique();
    table.string('code', 3).notNullable().unique();
    table.string('currency_code', 3).notNullable();
    table.string('currency_symbol', 5);
    table.string('phone_code', 10);
    table.string('timezone', 50);
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Currencies
  await knex.schema.createTable('currencies', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('code', 3).notNullable().unique();
    table.string('name', 50).notNullable();
    table.string('symbol', 5);
    table.integer('decimal_places').defaultTo(2);
    table.decimal('exchange_rate', 15, 6).defaultTo(1.0);
    table.boolean('is_active').defaultTo(true);
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Regions/States
  await knex.schema.createTable('regions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable();
    table.string('code', 10);
    table.uuid('country_id').notNullable().references('id').inTable('countries').onDelete('CASCADE');
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.unique(['code', 'country_id']);
  });

  // Cities
  await knex.schema.createTable('cities', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable();
    table.uuid('region_id').notNullable().references('id').inTable('regions').onDelete('CASCADE');
    table.string('postal_code', 20);
    table.boolean('is_active').defaultTo(true);
  });

  // Tax rates by country
  await knex.schema.createTable('tax_rates', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable();
    table.decimal('rate', 5, 2).notNullable();
    table.uuid('country_id').references('id').inTable('countries').onDelete('CASCADE');
    table.uuid('region_id').references('id').inTable('regions').onDelete('CASCADE');
    table.string('category', 50);
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Add country/currency to stores
  await knex.schema.alterTable('stores', (table) => {
    table.uuid('country_id').references('id').inTable('countries');
    table.uuid('city_id').references('id').inTable('cities');
    table.string('timezone', 50).defaultTo('Africa/Nairobi');
  });

  // Add currency to orders
  await knex.schema.alterTable('orders', (table) => {
    table.string('currency', 3).defaultTo('KES');
  });

  // Add currency to payments
  await knex.schema.alterTable('payments', (table) => {
    table.string('currency', 3).defaultTo('KES');
  });

  // Seed default data
  await seedCountriesAndCurrencies(knex);
};

async function seedCountriesAndCurrencies(knex) {
  // Currencies
  await knex('currencies').insert([
    { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', decimal_places: 2, exchange_rate: 1.0 },
    { code: 'USD', name: 'US Dollar', symbol: '$', decimal_places: 2, exchange_rate: 0.0077 },
    { code: 'EUR', name: 'Euro', symbol: '€', decimal_places: 2, exchange_rate: 0.0071 },
    { code: 'GBP', name: 'British Pound', symbol: '£', decimal_places: 2, exchange_rate: 0.0061 },
    { code: 'TZS', name: 'Tanzanian Shilling', symbol: 'TSh', decimal_places: 2, exchange_rate: 19.5 },
    { code: 'UGX', name: 'Ugandan Shilling', symbol: 'USh', decimal_places: 2, exchange_rate: 28.5 },
    { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', decimal_places: 2, exchange_rate: 12.2 },
  ]);

  // Countries
  const [ke] = await knex('countries').insert([
    { name: 'Kenya', code: 'KE', currency_code: 'KES', currency_symbol: 'KSh', phone_code: '+254', timezone: 'Africa/Nairobi' },
    { name: 'Tanzania', code: 'TZ', currency_code: 'TZS', currency_symbol: 'TSh', phone_code: '+255', timezone: 'Africa/Dar_es_Salaam' },
    { name: 'Uganda', code: 'UG', currency_code: 'UGX', currency_symbol: 'USh', phone_code: '+256', timezone: 'Africa/Kampala' },
    { name: 'Nigeria', code: 'NG', currency_code: 'NGN', currency_symbol: '₦', phone_code: '+234', timezone: 'Africa/Lagos' },
    { name: 'United States', code: 'US', currency_code: 'USD', currency_symbol: '$', phone_code: '+1', timezone: 'America/New_York' },
    { name: 'United Kingdom', code: 'GB', currency_code: 'GBP', currency_symbol: '£', phone_code: '+44', timezone: 'Europe/London' },
  ]).returning('id');

  // Kenya regions
  const [nairobi] = await knex('regions').insert([
    { name: 'Nairobi County', code: 'NBO', country_id: ke.id },
    { name: 'Mombasa County', code: 'MSA', country_id: ke.id },
    { name: 'Kisumu County', code: 'KSM', country_id: ke.id },
  ]).returning('id');

  // Kenya cities
  await knex('cities').insert([
    { name: 'Nairobi', region_id: nairobi.id, postal_code: '00100' },
    { name: 'Westlands', region_id: nairobi.id, postal_code: '00800' },
  ]);

  // Tax rates
  await knex('tax_rates').insert([
    { name: 'VAT Kenya', rate: 16.00, country_id: ke.id, category: 'standard', is_active: true },
    { name: 'VAT Kenya - Zero Rated', rate: 0.00, country_id: ke.id, category: 'zero_rated', is_active: true },
  ]);
}

exports.down = async function(knex) {
  await knex.schema.alterTable('payments', (table) => { table.dropColumn('currency'); });
  await knex.schema.alterTable('orders', (table) => { table.dropColumn('currency'); });
  await knex.schema.alterTable('stores', (table) => { table.dropColumn('country_id'); table.dropColumn('city_id'); table.dropColumn('timezone'); });
  await knex.schema.dropTableIfExists('tax_rates');
  await knex.schema.dropTableIfExists('cities');
  await knex.schema.dropTableIfExists('regions');
  await knex.schema.dropTableIfExists('currencies');
  await knex.schema.dropTableIfExists('countries');
};
