const db = require('./src/config/database');
const bcrypt = require('bcrypt');

async function seedAdmin() {
  try {
    const existing = await db('users').where({ email: 'admin@furnishop.co.ke' }).first();
    
    if (existing) {
      console.log('Admin already exists');
      process.exit(0);
    }
    
    const hashedPassword = await bcrypt.hash('furnishop.pass2026', 10);
    
    await db('users').insert({
      email: 'admin@furnishop.co.ke',
      password: hashedPassword,
      role: 'super_admin',
      email_verified: true,
    });
    
    console.log('Admin user created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
}

seedAdmin();
