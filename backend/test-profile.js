const db = require('./src/config/database');

async function testProfile() {
  try {
    const user = await db('users')
      .where({ email: 'admin@furnishop.co.ke' })
      .select('id', 'email', 'role', 'created_at')
      .first();
    
    console.log('User found:', user);
    
    if (user) {
      const profile = await db('users')
        .where({ id: user.id })
        .select('id', 'email', 'role', 'created_at')
        .first();
      console.log('Profile query works:', profile);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Test error:', error.message);
    process.exit(1);
  }
}

testProfile();
