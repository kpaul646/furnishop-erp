exports.up = async function(knex) {
  await knex.schema.createTable('payroll_roles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 50).notNullable().unique();
    table.string('description', 200);
    table.jsonb('permissions');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  // Seed default roles
  await knex('payroll_roles').insert([
    {
      name: 'hr_officer',
      description: 'Can create employees and prepare payroll',
      permissions: JSON.stringify(['employee.create', 'employee.edit', 'payroll.prepare']),
    },
    {
      name: 'hr_manager',
      description: 'Can approve employees and review payroll',
      permissions: JSON.stringify(['employee.approve', 'payroll.review']),
    },
    {
      name: 'finance_manager',
      description: 'Can verify employees and review payroll',
      permissions: JSON.stringify(['employee.verify', 'payroll.review']),
    },
    {
      name: 'finance_director',
      description: 'Can approve payroll and process payments',
      permissions: JSON.stringify(['payroll.approve', 'payroll.pay', 'employee.verify']),
    },
    {
      name: 'auditor',
      description: 'View only access to payroll',
      permissions: JSON.stringify(['payroll.view', 'employee.view']),
    },
  ]);
};

exports.down = async function(knex) {
  await knex.schema.dropTableIfExists('payroll_roles');
};
