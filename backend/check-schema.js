const db = require('./src/config/database');

async function checkTables() {
  try {
    const productsColumns = await db.raw("SELECT column_name FROM information_schema.columns WHERE table_name = 'products' ORDER BY ordinal_position");
    console.log('=== Products Columns ===');
    productsColumns.rows.forEach(col => console.log(col.column_name));
    
    const employeesColumns = await db.raw("SELECT column_name FROM information_schema.columns WHERE table_name = 'employees' ORDER BY ordinal_position");
    console.log('\n=== Employees Columns ===');
    employeesColumns.rows.forEach(col => console.log(col.column_name));
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkTables();
