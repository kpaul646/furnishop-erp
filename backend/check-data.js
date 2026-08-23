const db = require('./src/config/database');

async function checkData() {
  try {
    const products = await db('products').select('*');
    console.log('=== Products in DB ===');
    console.log('Count:', products.length);
    products.forEach(p => console.log(p.id, p.name, p.sku, p.price, p.quantity));

    const employees = await db('employees').select('id', 'first_name', 'last_name', 'employee_number', 'status');
    console.log('\n=== Employees in DB ===');
    console.log('Count:', employees.length);
    employees.forEach(e => console.log(e.id, e.first_name, e.last_name, e.employee_number, e.status));

    const stores = await db('stores').select('id', 'name');
    console.log('\n=== Stores in DB ===');
    console.log('Count:', stores.length);
    stores.forEach(s => console.log(s.id, s.name));

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkData();
