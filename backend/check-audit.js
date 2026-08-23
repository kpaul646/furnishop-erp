const db = require('./src/config/database');

async function checkAuditLogs() {
  try {
    const columns = await db.raw("SELECT column_name FROM information_schema.columns WHERE table_name = 'audit_logs' ORDER BY ordinal_position");
    console.log('=== Audit Logs Columns ===');
    columns.rows.forEach(col => console.log(col.column_name));
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkAuditLogs();
