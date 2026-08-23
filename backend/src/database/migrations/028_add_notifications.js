exports.up = async function(knex) {
  await knex.schema.createTable('notifications', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('type', 50).notNullable();
    table.string('title', 200).notNullable();
    table.text('message');
    table.boolean('is_read').defaultTo(false);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Index for faster queries
  await knex.schema.raw('CREATE INDEX idx_notifications_user_id ON notifications(user_id)');
  await knex.schema.raw('CREATE INDEX idx_notifications_created_at ON notifications(created_at)');
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('notifications');
};
