const crypto = require('crypto');
const db = require('../config/database');
const logger = require('../utils/logger');

class AuditService {
  /**
   * Log an event to the immutable audit trail
   */
  async log({ actorId, actorRole, eventType, eventStatus, resourceType, resourceId, changes, req }) {
    try {
      // Get the hash of the last log entry for chain integrity
      const lastLog = await db('audit_logs')
        .orderBy('id', 'desc')
        .select('current_hash')
        .first();
      
      const previousHash = lastLog ? lastLog.current_hash : '0'.repeat(64);
      
      // Build the entry
      const entry = {
        actor_id: actorId || null,
        actor_role: actorRole || null,
        event_type: eventType,
        event_status: eventStatus,
        resource_type: resourceType || null,
        resource_id: resourceId || null,
        changes_json: changes || null,
        ip_address: req?.ip || '0.0.0.0',
        user_agent: req?.headers?.['user-agent'] || null,
        endpoint: req?.originalUrl || null,
        request_id: req?.requestId || crypto.randomUUID(),
        previous_hash: previousHash,
        current_hash: '', // Will compute below
      };

      // Compute hash of this entry
      const hashInput = JSON.stringify({
        ...entry,
        created_at: new Date().toISOString(),
      });
      entry.current_hash = crypto.createHash('sha256').update(hashInput).digest('hex');

      await db('audit_logs').insert(entry);
    } catch (error) {
      logger.error('Failed to write audit log', { error: error.message });
      // Never block the main operation for audit failure
    }
  }

  /**
   * Query audit logs with filters
   */
  async query({ actorId, eventType, resourceType, resourceId, startDate, endDate, limit = 100, offset = 0 }) {
    let query = db('audit_logs').orderBy('created_at', 'desc');

    if (actorId) query = query.where('actor_id', actorId);
    if (eventType) query = query.where('event_type', eventType);
    if (resourceType) query = query.where('resource_type', resourceType);
    if (resourceId) query = query.where('resource_id', resourceId);
    if (startDate) query = query.where('created_at', '>=', startDate);
    if (endDate) query = query.where('created_at', '<=', endDate);

    const [logs, count] = await Promise.all([
      query.limit(limit).offset(offset),
      db('audit_logs').count('id as total').first(),
    ]);

    return {
      logs,
      total: parseInt(count.total),
      limit,
      offset,
    };
  }

  /**
   * Verify the integrity of the audit chain
   * Returns true if the chain hasn't been tampered with
   */
  async verifyIntegrity() {
    const logs = await db('audit_logs').orderBy('id', 'asc').select('id', 'previous_hash', 'current_hash', 'event_type', 'created_at');
    
    for (let i = 1; i < logs.length; i++) {
      const previousLog = logs[i - 1];
      const currentLog = logs[i];
      
      if (currentLog.previous_hash !== previousLog.current_hash) {
        logger.error('Audit chain integrity broken', {
          logId: currentLog.id,
          expected: previousLog.current_hash,
          actual: currentLog.previous_hash,
        });
        return { valid: false, brokenAt: currentLog.id };
      }
    }
    
    return { valid: true, totalEntries: logs.length };
  }
}

module.exports = new AuditService();

