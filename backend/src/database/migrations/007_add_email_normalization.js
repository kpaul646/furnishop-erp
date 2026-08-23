exports.up = async function(knex) {
  await knex.schema.raw('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email)) WHERE deleted_at IS NULL');
};

exports.down = async function(knex) {
  await knex.schema.raw('DROP INDEX IF EXISTS idx_users_email_lower');
};
