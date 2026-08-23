const { execSync } = require('child_process');

// Run migrations
try {
  console.log('Running migrations...');
  execSync('npx knex migrate:latest', { stdio: 'inherit' });
  console.log('Migrations complete');
} catch (error) {
  console.log('Migration error:', error.message);
}

// Run seed
try {
  console.log('Seeding admin user...');
  execSync('node seed-admin.js', { stdio: 'inherit' });
  console.log('Seed complete');
} catch (error) {
  console.log('Seed error:', error.message);
}

// Start server
console.log('Starting server...');
require('./src/server');
