const db = require('./src/config/database');

async function testProductQuery() {
  try {
    const products = await db('products').select('*').limit(3);
    console.log('Direct DB query:');
    console.log(JSON.stringify(products, null, 2));
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

testProductQuery();
