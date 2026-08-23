exports.up = async function(knex) {
  // Add status and verification columns to employees
  await knex.schema.alterTable('employees', (table) => {
    table.string('status', 20).defaultTo('draft');
    table.string('bank_name', 100);
    table.string('bank_account', 50);
    table.string('bank_branch', 100);
    table.string('emergency_contact_name', 100);
    table.string('emergency_contact_phone', 50);
    table.string('physical_address', 200);
    table.uuid('approved_by').references('id').inTable('users');
    table.timestamp('approved_at', { useTz: true });
    table.uuid('verified_by').references('id').inTable('users');
    table.timestamp('verified_at', { useTz: true });
  });
};

exports.down = async function(knex) {
  await knex.schema.alterTable('employees', (table) => {
    table.dropColumn('status');
    table.dropColumn('bank_name');
    table.dropColumn('bank_account');
    table.dropColumn('bank_branch');
    table.dropColumn('emergency_contact_name');
    table.dropColumn('emergency_contact_phone');
    table.dropColumn('physical_address');
    table.dropColumn('approved_by');
    table.dropColumn('approved_at');
    table.dropColumn('verified_by');
    table.dropColumn('verified_at');
  });
};
