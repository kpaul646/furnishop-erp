const db = require('./src/config/database');

async function clearEmployees() {
  try {
    // Delete all payroll items and payslips first (foreign key cascade)
    await db('payslips').del();
    await db('payroll_items').del();
    await db('payroll_runs').del();
    await db('leave_requests').del();
    await db('attendance_records').del();
    await db('employees').del();
    
    console.log('All employees and payroll data cleared successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error clearing employees:', error.message);
    process.exit(1);
  }
}

clearEmployees();
