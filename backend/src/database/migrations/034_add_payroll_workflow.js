exports.up = async function(knex) {
  await knex.schema.alterTable('payroll_runs', (table) => {
    table.uuid('prepared_by').references('id').inTable('users');
    table.timestamp('prepared_at', { useTz: true });
    table.uuid('reviewed_by').references('id').inTable('users');
    table.timestamp('reviewed_at', { useTz: true });
    table.uuid('approved_by').references('id').inTable('users');
    table.timestamp('approved_at', { useTz: true });
    table.uuid('paid_by').references('id').inTable('users');
    table.timestamp('paid_at', { useTz: true });
    table.string('payment_reference', 100);
    table.text('approval_notes');
  });
};

exports.down = async function(knex) {
  await knex.schema.alterTable('payroll_runs', (table) => {
    table.dropColumn('prepared_by');
    table.dropColumn('prepared_at');
    table.dropColumn('reviewed_by');
    table.dropColumn('reviewed_at');
    table.dropColumn('approved_by');
    table.dropColumn('approved_at');
    table.dropColumn('paid_by');
    table.dropColumn('paid_at');
    table.dropColumn('payment_reference');
    table.dropColumn('approval_notes');
  });
};
