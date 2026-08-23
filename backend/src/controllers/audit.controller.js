const db = require('../config/database');

class AuditController {
  async getAuditLogs(req, res) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;
      
      // Try with left join, but handle missing columns gracefully
      let logs;
      try {
        logs = await db('audit_logs')
          .leftJoin('users', 'audit_logs.user_id', 'users.id')
          .select('audit_logs.*', 'users.email')
          .orderBy('audit_logs.created_at', 'desc')
          .limit(limit)
          .offset(offset);
      } catch (joinError) {
        // If join fails, just get audit logs without join
        logs = await db('audit_logs')
          .select('*')
          .orderBy('created_at', 'desc')
          .limit(limit)
          .offset(offset);
      }
      
      const totalResult = await db('audit_logs').count('id as count').first();
      const total = parseInt(totalResult.count);
      
      res.json({ 
        success: true, 
        data: { 
          logs,
          total,
          page: parseInt(page),
          limit: parseInt(limit),
        } 
      });
    } catch (error) {
      console.error('Get audit logs error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new AuditController();
