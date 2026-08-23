const db = require('../config/database');

async function orgFilter(req, res, next) {
  try {
    const isSuperAdmin = req.user?.roles?.some(r => r.name === 'super_admin');
    
    if (isSuperAdmin) {
      console.log('Org filter: Super admin - skip');
      return next();
    }

    console.log('Org filter: Looking up org for user:', req.user?.sub);

    const member = await db('organization_members')
      .where({ user_id: req.user.sub })
      .first();

    console.log('Org filter: Found member:', member);

    if (member) {
      req.organizationId = member.organization_id;
      console.log('Org filter: Set organizationId to', req.organizationId);
      return next();
    }

    return res.status(403).json({
      success: false,
      error: { code: 'NO_ORGANIZATION', message: 'No organization assigned' }
    });

  } catch (error) {
    console.error('Org filter error:', error.message, error.stack);
    return res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

module.exports = { orgFilter };
