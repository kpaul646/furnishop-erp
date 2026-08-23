exports.up = async function(knex) {
  await knex.schema.createTable('audit_logs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').references('id').inTable('users');
    table.string('action', 100).notNullable();
    table.string('entity', 100);
    table.uuid('entity_id');
    table.jsonb('old_values');
    table.jsonb('new_values');
    table.string('ip_address', 45);
    table.string('user_agent', 500);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw('CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id)');
  await knex.schema.raw('CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at)');
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('audit_logs');
};
