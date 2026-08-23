exports.up = async function(knex) {
  await knex.schema.createTable('order_versions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('order_id').notNullable().references('id').inTable('orders').onDelete('CASCADE');
    table.jsonb('snapshot').notNullable();
    table.string('change_reason', 500);
    table.uuid('changed_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_order_versions ON order_versions(order_id)');
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('order_versions');
};
