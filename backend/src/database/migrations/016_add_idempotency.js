exports.up = async function(knex) {
  await knex.schema.createTable('idempotency_keys', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('key', 255).notNullable().unique();
    table.string('resource_type', 50).notNullable();
    table.uuid('resource_id');
    table.jsonb('response_data');
    table.integer('status_code');
    table.timestamp('expires_at', { useTz: true }).notNullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_idempotency_key ON idempotency_keys(key)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_idempotency_expiry ON idempotency_keys(expires_at)');
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('idempotency_keys');
};
