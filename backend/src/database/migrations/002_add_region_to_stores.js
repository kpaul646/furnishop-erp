exports.up = async function(knex) {
  await knex.schema.alterTable('stores', (table) => {
    table.string('region', 100);
  });
};

exports.down = async function(knex) {
  await knex.schema.alterTable('stores', (table) => {
    table.dropColumn('region');
  });
};