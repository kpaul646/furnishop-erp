const db = require('./src/config/database');

async function checkProductsColumns() {
  try {
    const columns = await db.raw("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'products' ORDER BY ordinal_position");
    console.log('=== Products Table Columns ===');
    columns.rows.forEach(col => {
      console.log(col.column_name, '(', col.data_type, ')');
    });
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkProductsColumns();
