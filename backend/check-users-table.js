const db = require('./src/config/database');

async function checkUsersTable() {
  try {
    const columns = await db.raw("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position");
    console.log('=== Users Table Columns ===');
    columns.rows.forEach(col => {
      console.log(col.column_name, '(', col.data_type, ')');
    });
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkUsersTable();
