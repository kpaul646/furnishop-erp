exports.up = async function(knex) {
  await knex.schema.createTable('mpesa_transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('merchant_request_id');
    table.string('checkout_request_id');
    table.string('order_number');
    table.string('phone_number', 20);
    table.decimal('amount', 12, 2);
    table.string('status', 20).defaultTo('pending');
    table.string('mpesa_receipt');
    table.integer('result_code');
    table.string('result_desc');
    table.jsonb('response_data');
    table.jsonb('callback_data');
    table.timestamp('completed_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw("ALTER TABLE mpesa_transactions ADD CONSTRAINT chk_mpesa_status CHECK (status IN ('pending', 'completed', 'failed'))");
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_mpesa_checkout ON mpesa_transactions(checkout_request_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_mpesa_order ON mpesa_transactions(order_number)');
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('mpesa_transactions');
};
