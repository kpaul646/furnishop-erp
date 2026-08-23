const db = require('./src/config/database');

async function fixMigration() {
  try {
    // Check if migration 029 is already in the migrations table
    const existing = await db('knex_migrations')
      .where({ name: '029_add_audit_logs.js' })
      .first();
    
    if (existing) {
      console.log('Migration 029 already recorded, updating batch');
      await db('knex_migrations')
        .where({ name: '029_add_audit_logs.js' })
        .update({ batch: 16 });
    } else {
      console.log('Recording migration 029 as completed');
      await db('knex_migrations').insert({
        name: '029_add_audit_logs.js',
        batch: 16,
        migration_time: new Date(),
      });
    }
    
    console.log('Migration 029 fixed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing migration:', error.message);
    process.exit(1);
  }
}

fixMigration();
