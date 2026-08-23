const db = require('./src/config/database');
const passwordService = require('./src/services/password.service');
const encryption = require('./src/utils/encryption');

async function createCompanyAdmins() {
  const orgs = await db('organizations').select('id', 'name', 'slug');
  
  for (const org of orgs) {
    const email = 'admin@' + org.slug + '.com';
    const hash = await passwordService.hash('CompanyPass123!');
    
    const [user] = await db('users').insert({
      email: email,
      email_encrypted: encryption.encrypt(email),
      full_name_encrypted: encryption.encrypt(org.name + ' Admin'),
      password_hash: hash,
      is_active: true,
      is_verified: true,
    }).returning('id');

    const role = await db('roles').where({ name: 'store_manager' }).first();
    
    await db('user_roles').insert({
      user_id: user.id,
      role_id: role.id,
      scope_type: 'global',
    });

    await db('organization_members').insert({
      organization_id: org.id,
      user_id: user.id,
      role: 'admin',
    });

    console.log('Created: ' + email + ' / CompanyPass123!');
  }
  
  process.exit(0);
}
createCompanyAdmins().catch(e => { console.error(e.message); process.exit(1); });
