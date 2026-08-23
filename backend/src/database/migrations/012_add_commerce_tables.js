exports.up = async function(knex) {
  // Refunds
  await knex.schema.createTable('refunds', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('order_id').notNullable().references('id').inTable('orders').onDelete('RESTRICT');
    table.uuid('payment_id').references('id').inTable('payments').onDelete('RESTRICT');
    table.decimal('amount', 12, 2).notNullable();
    table.string('reason', 500);
    table.string('status', 20).notNullable().defaultTo('pending');
    table.string('refund_method', 30);
    table.string('transaction_id');
    table.uuid('processed_by').references('id').inTable('users');
    table.text('notes');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw("ALTER TABLE refunds ADD CONSTRAINT chk_refunds_status CHECK (status IN ('pending', 'approved', 'processed', 'rejected'))");
  await knex.schema.raw('ALTER TABLE refunds ADD CONSTRAINT chk_refunds_amount CHECK (amount > 0)');

  // Invoices
  await knex.schema.createTable('invoices', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('invoice_number', 30).notNullable().unique();
    table.uuid('order_id').notNullable().references('id').inTable('orders').onDelete('RESTRICT');
    table.uuid('customer_id').notNullable().references('id').inTable('users').onDelete('RESTRICT');
    table.decimal('subtotal', 12, 2).notNullable();
    table.decimal('tax', 12, 2).defaultTo(0);
    table.decimal('discount', 12, 2).defaultTo(0);
    table.decimal('total', 12, 2).notNullable();
    table.string('currency', 3).defaultTo('KES');
    table.string('status', 20).defaultTo('issued');
    table.timestamp('due_date', { useTz: true });
    table.timestamp('paid_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw("ALTER TABLE invoices ADD CONSTRAINT chk_invoices_status CHECK (status IN ('draft', 'issued', 'paid', 'cancelled', 'overdue'))");
  await knex.schema.raw('ALTER TABLE invoices ADD CONSTRAINT chk_invoices_total CHECK (total >= 0)');

  await knex.schema.createTable('invoice_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('invoice_id').notNullable().references('id').inTable('invoices').onDelete('CASCADE');
    table.string('description', 500).notNullable();
    table.integer('quantity').notNullable();
    table.decimal('unit_price', 12, 2).notNullable();
    table.decimal('total_price', 12, 2).notNullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Suppliers
  await knex.schema.createTable('suppliers', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 200).notNullable();
    table.string('code', 30).notNullable().unique();
    table.string('contact_person', 200);
    table.string('email', 255);
    table.string('phone', 50);
    table.text('address');
    table.string('country', 100);
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Purchase Orders
  await knex.schema.createTable('purchase_orders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('po_number', 30).notNullable().unique();
    table.uuid('supplier_id').notNullable().references('id').inTable('suppliers').onDelete('RESTRICT');
    table.uuid('store_id').notNullable().references('id').inTable('stores').onDelete('RESTRICT');
    table.string('status', 20).defaultTo('draft');
    table.decimal('total', 12, 2).notNullable();
    table.date('order_date');
    table.date('expected_date');
    table.text('notes');
    table.uuid('created_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw("ALTER TABLE purchase_orders ADD CONSTRAINT chk_po_status CHECK (status IN ('draft', 'sent', 'confirmed', 'received', 'cancelled'))");

  await knex.schema.createTable('purchase_order_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('po_id').notNullable().references('id').inTable('purchase_orders').onDelete('CASCADE');
    table.uuid('product_id').references('id').inTable('products').onDelete('SET NULL');
    table.string('description', 500);
    table.integer('quantity').notNullable();
    table.decimal('unit_cost', 12, 2).notNullable();
    table.decimal('total_cost', 12, 2).notNullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Stock Transfers
  await knex.schema.createTable('stock_transfers', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('transfer_number', 30).notNullable().unique();
    table.uuid('from_store_id').notNullable().references('id').inTable('stores').onDelete('RESTRICT');
    table.uuid('to_store_id').notNullable().references('id').inTable('stores').onDelete('RESTRICT');
    table.string('status', 20).defaultTo('pending');
    table.text('notes');
    table.uuid('requested_by').references('id').inTable('users');
    table.uuid('approved_by').references('id').inTable('users');
    table.timestamp('approved_at', { useTz: true });
    table.timestamp('completed_at', { useTz: true });
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw("ALTER TABLE stock_transfers ADD CONSTRAINT chk_transfer_status CHECK (status IN ('pending', 'approved', 'in_transit', 'received', 'cancelled'))");
  await knex.schema.raw("ALTER TABLE stock_transfers ADD CONSTRAINT chk_transfer_stores CHECK (from_store_id != to_store_id)");

  await knex.schema.createTable('stock_transfer_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('transfer_id').notNullable().references('id').inTable('stock_transfers').onDelete('CASCADE');
    table.uuid('product_id').notNullable().references('id').inTable('products').onDelete('RESTRICT');
    table.integer('quantity').notNullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw('ALTER TABLE stock_transfer_items ADD CONSTRAINT chk_transfer_qty CHECK (quantity > 0)');

  // Add indexes for new tables
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_refunds_order ON refunds(order_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_invoices_order ON invoices(order_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_suppliers_code ON suppliers(code)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_po_supplier ON purchase_orders(supplier_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_po_store ON purchase_orders(store_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_transfers_from ON stock_transfers(from_store_id)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_transfers_to ON stock_transfers(to_store_id)');
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('stock_transfer_items');
  await knex.schema.dropTableIfExists('stock_transfers');
  await knex.schema.dropTableIfExists('purchase_order_items');
  await knex.schema.dropTableIfExists('purchase_orders');
  await knex.schema.dropTableIfExists('suppliers');
  await knex.schema.dropTableIfExists('invoice_items');
  await knex.schema.dropTableIfExists('invoices');
  await knex.schema.dropTableIfExists('refunds');
};
