exports.up = async function(knex) {
  await knex.schema.alterTable('products', (table) => {
    table.string('brand', 100);
    table.string('barcode', 50);
    table.decimal('weight_kg', 8, 2);
    table.integer('warranty_months');
    table.boolean('assembly_required').defaultTo(false);
    table.string('condition', 20).defaultTo('new');
  });

  await knex.schema.raw("ALTER TABLE products ADD CONSTRAINT chk_product_condition CHECK (condition IN ('new', 'used', 'refurbished', 'display'))");
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode)');
  await knex.schema.raw('CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand)');
};

exports.down = async function(knex) {
  await knex.schema.alterTable('products', (table) => {
    table.dropColumn('brand');
    table.dropColumn('barcode');
    table.dropColumn('weight_kg');
    table.dropColumn('warranty_months');
    table.dropColumn('assembly_required');
    table.dropColumn('condition');
  });
};
