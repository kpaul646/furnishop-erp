const db = require('./src/config/database');

async function fixAuditLogs() {
  try {
    // Check existing columns
    const columns = await db.raw("SELECT column_name FROM information_schema.columns WHERE table_name = 'audit_logs'");
    const columnNames = columns.rows.map(r => r.column_name);
    console.log('Existing columns:', columnNames);
    
    // Add missing columns
    if (!columnNames.includes('action')) {
      await db.raw('ALTER TABLE audit_logs ADD COLUMN action VARCHAR(100)');
      console.log('Added action column');
    }
    
    if (!columnNames.includes('entity')) {
      await db.raw('ALTER TABLE audit_logs ADD COLUMN entity VARCHAR(100)');
      console.log('Added entity column');
    }
    
    if (!columnNames.includes('entity_id')) {
      await db.raw('ALTER TABLE audit_logs ADD COLUMN entity_id UUID');
      console.log('Added entity_id column');
    }
    
    if (!columnNames.includes('user_id')) {
      await db.raw('ALTER TABLE audit_logs ADD COLUMN user_id UUID REFERENCES users(id)');
      console.log('Added user_id column');
    }
    
    if (!columnNames.includes('created_at')) {
      await db.raw('ALTER TABLE audit_logs ADD COLUMN created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP');
      console.log('Added created_at column');
    }
    
    if (!columnNames.includes('ip_address')) {
      await db.raw('ALTER TABLE audit_logs ADD COLUMN ip_address VARCHAR(45)');
      console.log('Added ip_address column');
    }
    
    if (!columnNames.includes('user_agent')) {
      await db.raw('ALTER TABLE audit_logs ADD COLUMN user_agent VARCHAR(500)');
      console.log('Added user_agent column');
    }
    
    console.log('Audit logs table fixed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing audit logs:', error.message);
    process.exit(1);
  }
}

fixAuditLogs();
