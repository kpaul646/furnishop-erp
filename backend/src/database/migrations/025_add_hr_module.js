exports.up = async function(knex) {
  // Create departments FIRST
  await knex.schema.createTable('departments', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable();
    table.uuid('organization_id').references('id').inTable('organizations');
  });

  // Create positions SECOND
  await knex.schema.createTable('positions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('title', 100).notNullable();
    table.uuid('department_id').references('id').inTable('departments');
    table.uuid('organization_id').references('id').inTable('organizations');
  });

  // Create employees THIRD (after departments and positions exist)
  await knex.schema.createTable('employees', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').references('id').inTable('users');
    table.string('employee_number', 30).notNullable().unique();
    table.string('first_name', 100).notNullable();
    table.string('last_name', 100).notNullable();
    table.string('national_id', 50);
    table.date('date_of_birth');
    table.date('hire_date');
    table.string('kra_pin', 50);
    table.string('nhif_number', 50);
    table.string('nssf_number', 50);
    table.decimal('basic_salary', 15, 2);
    table.uuid('department_id').references('id').inTable('departments');
    table.uuid('position_id').references('id').inTable('positions');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Rest of tables...
  await knex.schema.createTable('attendance_records', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    table.date('work_date').notNullable();
    table.time('clock_in');
    table.time('clock_out');
    table.decimal('hours_worked', 5, 2);
    table.string('status', 20).defaultTo('present');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('leave_types', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable();
    table.integer('days_per_year').defaultTo(21);
  });

  await knex.schema.createTable('leave_requests', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('employee_id').notNullable().references('id').inTable('employees').onDelete('CASCADE');
    table.uuid('leave_type_id').notNullable().references('id').inTable('leave_types');
    table.date('start_date').notNullable();
    table.date('end_date').notNullable();
    table.string('status', 20).defaultTo('pending');
    table.text('reason');
    table.uuid('approved_by').references('id').inTable('users');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('payroll_runs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('payroll_number', 30).notNullable().unique();
    table.string('period', 20).notNullable();
    table.date('payment_date');
    table.decimal('total_gross', 15, 2);
    table.decimal('total_deductions', 15, 2);
    table.decimal('total_net', 15, 2);
    table.string('status', 20).defaultTo('draft');
    table.uuid('organization_id').references('id').inTable('organizations');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('payroll_items', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('payroll_run_id').notNullable().references('id').inTable('payroll_runs').onDelete('CASCADE');
    table.uuid('employee_id').notNullable().references('id').inTable('employees');
    table.decimal('basic_pay', 15, 2);
    table.decimal('allowances', 15, 2).defaultTo(0);
    table.decimal('paye', 15, 2).defaultTo(0);
    table.decimal('nhif', 15, 2).defaultTo(0);
    table.decimal('nssf', 15, 2).defaultTo(0);
    table.decimal('other_deductions', 15, 2).defaultTo(0);
    table.decimal('net_pay', 15, 2);
  });

  await knex.schema.createTable('payslips', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('payroll_item_id').notNullable().references('id').inTable('payroll_items').onDelete('CASCADE');
    table.string('payslip_number', 30).notNullable().unique();
    table.date('issue_date');
    table.jsonb('details');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('payslips');
  await knex.schema.dropTableIfExists('payroll_items');
  await knex.schema.dropTableIfExists('payroll_runs');
  await knex.schema.dropTableIfExists('leave_requests');
  await knex.schema.dropTableIfExists('leave_types');
  await knex.schema.dropTableIfExists('attendance_records');
  await knex.schema.dropTableIfExists('employees');
  await knex.schema.dropTableIfExists('positions');
  await knex.schema.dropTableIfExists('departments');
};
