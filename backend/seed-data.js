const db = require('./src/config/database');

async function seedData() {
  try {
    // Seed Stores first (2 already exist)
    const stores = [
      { name: 'Mombasa Branch', address: 'Nyerere Avenue, Mombasa', phone: '+254700333444', email: 'mombasa@furnishop.co.ke', manager_name: 'Bob Ochieng' },
      { name: 'Nakuru Branch', address: 'Kenyatta Avenue, Nakuru', phone: '+254700555666', email: 'nakuru@furnishop.co.ke', manager_name: 'Carol Muthoni' },
    ];

    for (const store of stores) {
      const existing = await db('stores').where({ name: store.name }).first();
      if (!existing) {
        await db('stores').insert(store);
        console.log('Added store:', store.name);
      }
    }

    // Seed Employees
    const employees = [
      { employee_number: 'EMP-001', first_name: 'John', last_name: 'Doe', national_id: '12345678', hire_date: '2026-01-15', basic_salary: 50000, status: 'active' },
      { employee_number: 'EMP-002', first_name: 'Jane', last_name: 'Smith', national_id: '87654321', hire_date: '2026-02-01', basic_salary: 45000, status: 'active' },
      { employee_number: 'EMP-003', first_name: 'Peter', last_name: 'Kamau', national_id: '11223344', hire_date: '2026-03-10', basic_salary: 35000, status: 'draft' },
    ];

    for (const emp of employees) {
      const existing = await db('employees').where({ employee_number: emp.employee_number }).first();
      if (!existing) {
        await db('employees').insert(emp);
        console.log('Added employee:', emp.first_name, emp.last_name);
      }
    }

    // Seed Products - try different column names
    const products = [
      { name: 'Executive Office Desk', sku: 'FUR-001', price: 45000, quantity: 15 },
      { name: 'Leather Office Chair', sku: 'FUR-002', price: 25000, quantity: 25 },
      { name: '3-Seater Sofa', sku: 'FUR-003', price: 85000, quantity: 10 },
      { name: 'Coffee Table', sku: 'FUR-004', price: 15000, quantity: 20 },
      { name: 'Queen Size Bed', sku: 'FUR-005', price: 75000, quantity: 8 },
      { name: 'Wardrobe', sku: 'FUR-006', price: 55000, quantity: 12 },
      { name: 'Dining Table Set', sku: 'FUR-007', price: 65000, quantity: 6 },
      { name: 'Bookshelf', sku: 'FUR-008', price: 18000, quantity: 18 },
    ];

    for (const product of products) {
      const existing = await db('products').where({ sku: product.sku }).first();
      if (!existing) {
        await db('products').insert(product);
        console.log('Added product:', product.name);
      }
    }

    console.log('\nSeed complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
}

seedData();
