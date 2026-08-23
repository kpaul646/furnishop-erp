const db = require('./src/config/database');

async function seedAuditLogs() {
  try {
    // Get admin user
    const admin = await db('users').where({ email: 'admin@furnishop.co.ke' }).first();
    
    if (!admin) {
      console.log('Admin user not found');
      process.exit(1);
    }
    
    console.log('Found admin user:', admin.id);
    
    // Check if audit logs already have data
    const existingCount = await db('audit_logs').count('id as count').first();
    console.log('Existing audit logs:', existingCount.count);
    
    if (parseInt(existingCount.count) > 0) {
      console.log('Audit logs already have data, skipping seed');
      process.exit(0);
    }
    
    // Sample audit logs
    const sampleLogs = [
      {
        user_id: admin.id,
        action: 'LOGIN',
        entity: 'auth',
        entity_id: admin.id,
        ip_address: '127.0.0.1',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
      {
        user_id: admin.id,
        action: 'CREATE',
        entity: 'product',
        entity_id: null,
        ip_address: '127.0.0.1',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
      {
        user_id: admin.id,
        action: 'UPDATE',
        entity: 'order',
        entity_id: null,
        ip_address: '127.0.0.1',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
      {
        user_id: admin.id,
        action: 'DELETE',
        entity: 'advert',
        entity_id: null,
        ip_address: '127.0.0.1',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
      {
        user_id: admin.id,
        action: 'EXPORT',
        entity: 'report',
        entity_id: null,
        ip_address: '127.0.0.1',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
    ];
    
    // Insert with different timestamps
    for (let i = 0; i < sampleLogs.length; i++) {
      const log = sampleLogs[i];
      await db('audit_logs').insert({
        ...log,
        created_at: new Date(Date.now() - (i * 3600000)), // Stagger by 1 hour
      });
    }
    
    console.log('Seeded 5 sample audit logs');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding audit logs:', error.message);
    process.exit(1);
  }
}

seedAuditLogs();
