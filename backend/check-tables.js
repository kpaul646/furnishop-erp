const db = require('./src/config/database');

async function checkTables() {
  try {
    // Check users table columns
    const usersColumns = await db.raw("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'");
    console.log('=== Users Table Columns ===');
    usersColumns.rows.forEach(col => console.log(col.column_name));
    
    // Check audit_logs table columns
    const auditColumns = await db.raw("SELECT column_name FROM information_schema.columns WHERE table_name = 'audit_logs'");
    console.log('\n=== Audit Logs Table Columns ===');
    auditColumns.rows.forEach(col => console.log(col.column_name));
    
    // Check if audit_logs has any tables
    const auditCount = await db('audit_logs').count('id as count').first();
    console.log('\nAudit logs count:', auditCount.count);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkTables();
