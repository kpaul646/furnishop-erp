exports.up = async function(knex) {
  await knex.raw('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('email', 255).notNullable().unique();
    table.text('email_encrypted').notNullable();
    table.text('phone_encrypted');
    table.text('full_name_encrypted').notNullable();
    table.string('password_hash', 255).notNullable();
    table.timestamp('password_changed_at', { useTz: true });
    table.boolean('mfa_enabled').defaultTo(false);
    table.text('mfa_secret_encrypted');
    table.specificType('mfa_recovery_codes_encrypted', 'text[]');
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_verified').defaultTo(false);
    table.timestamp('verified_at', { useTz: true });
    table.timestamp('locked_until', { useTz: true });
    table.integer('failed_login_attempts').defaultTo(0);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('last_login_at', { useTz: true });
    table.specificType('last_login_ip', 'inet');
    table.timestamp('accepted_terms_at', { useTz: true });
    table.timestamp('data_retention_until', { useTz: true });
    table.timestamp('deleted_at', { useTz: true });
  });

  await knex.schema.createTable('sessions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('refresh_token_hash', 255).notNullable();
    table.uuid('token_family').notNullable();
    table.string('previous_token_hash', 255);
    table.text('device_fingerprint').notNullable();
    table.specificType('ip_address', 'inet').notNullable();
    table.text('user_agent');
    table.string('location_city', 100);
    table.string('location_country', 100);
    table.boolean('is_valid').defaultTo(true);
    table.timestamp('expires_at', { useTz: true }).notNullable();
    table.timestamp('revoked_at', { useTz: true });
    table.string('revoked_reason', 50);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('roles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 50).notNullable().unique();
    table.text('description');
    table.integer('hierarchy_level').notNullable();
    table.boolean('is_system_role').defaultTo(false);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('permissions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('resource', 50).notNullable();
    table.string('action', 50).notNullable();
    table.text('description');
    table.unique(['resource', 'action']);
  });

  await knex.schema.createTable('role_permissions', (table) => {
    table.uuid('role_id').notNullable().references('id').inTable('roles').onDelete('CASCADE');
    table.uuid('permission_id').notNullable().references('id').inTable('permissions').onDelete('CASCADE');
    table.timestamp('granted_at', { useTz: true }).defaultTo(knex.fn.now());
    table.uuid('granted_by').references('id').inTable('users');
    table.primary(['role_id', 'permission_id']);
  });

  await knex.schema.createTable('stores', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.string('name', 100).notNullable();
    table.string('code', 20).notNullable().unique();
    table.text('address_encrypted').notNullable();
    table.text('phone_encrypted');
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('user_roles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('role_id').notNullable().references('id').inTable('roles').onDelete('RESTRICT');
    table.string('scope_type', 20).notNullable();
    table.uuid('store_id').references('id').inTable('stores');
    table.timestamp('granted_at', { useTz: true }).defaultTo(knex.fn.now());
    table.uuid('granted_by').references('id').inTable('users');
    table.timestamp('expires_at', { useTz: true });
  });

  await knex.schema.createTable('audit_logs', (table) => {
    table.bigIncrements('id').primary();
    table.uuid('actor_id').references('id').inTable('users');
    table.string('actor_role', 50);
    table.uuid('impersonator_id').references('id').inTable('users');
    table.string('event_type', 100).notNullable();
    table.string('event_status', 20).notNullable();
    table.string('resource_type', 50);
    table.uuid('resource_id');
    table.jsonb('changes_json');
    table.specificType('ip_address', 'inet').notNullable();
    table.text('user_agent');
    table.string('endpoint', 255);
    table.uuid('request_id');
    table.string('previous_hash', 64).notNullable();
    table.string('current_hash', 64).notNullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('login_attempts', (table) => {
    table.bigIncrements('id').primary();
    table.string('email_attempted', 255);
    table.specificType('ip_address', 'inet').notNullable();
    table.string('attempt_status', 20).notNullable();
    table.text('failure_reason');
    table.text('user_agent');
    table.text('device_fingerprint');
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('verification_tokens', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('uuid_generate_v4()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('token_hash', 255).notNullable();
    table.string('token_type', 20).notNullable();
    table.boolean('is_used').defaultTo(false);
    table.timestamp('used_at', { useTz: true });
    table.timestamp('expires_at', { useTz: true }).notNullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });

  await knex.schema.raw(`
    CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
    CREATE INDEX idx_sessions_user ON sessions(user_id, is_valid);
    CREATE INDEX idx_sessions_token ON sessions(refresh_token_hash);
    CREATE INDEX idx_sessions_family ON sessions(token_family);
    CREATE INDEX idx_user_roles_active ON user_roles(user_id, expires_at);
    CREATE INDEX idx_audit_actor ON audit_logs(actor_id, created_at);
    CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);
    CREATE INDEX idx_audit_event ON audit_logs(event_type, created_at);
    CREATE INDEX idx_attempts_email_time ON login_attempts(email_attempted, created_at);
    CREATE INDEX idx_attempts_ip_time ON login_attempts(ip_address, created_at);
    CREATE INDEX idx_verification_lookup ON verification_tokens(token_hash, token_type, is_used, expires_at);
  `);

  await knex.schema.raw(`
    CREATE OR REPLACE FUNCTION prevent_audit_modification()
    RETURNS TRIGGER AS $$
    BEGIN
      RAISE EXCEPTION 'Audit logs are immutable and cannot be modified or deleted.';
    END;
    $$ LANGUAGE plpgsql;
    
    CREATE TRIGGER audit_logs_immutable
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH STATEMENT EXECUTE FUNCTION prevent_audit_modification();
  `);
};

exports.down = async function(knex) {
  await knex.schema.raw('DROP TRIGGER IF EXISTS audit_logs_immutable ON audit_logs');
  await knex.schema.raw('DROP FUNCTION IF EXISTS prevent_audit_modification()');
  await knex.schema.dropTableIfExists('verification_tokens');
  await knex.schema.dropTableIfExists('login_attempts');
  await knex.schema.dropTableIfExists('audit_logs');
  await knex.schema.dropTableIfExists('user_roles');
  await knex.schema.dropTableIfExists('stores');
  await knex.schema.dropTableIfExists('role_permissions');
  await knex.schema.dropTableIfExists('permissions');
  await knex.schema.dropTableIfExists('roles');
  await knex.schema.dropTableIfExists('sessions');
  await knex.schema.dropTableIfExists('users');
};
