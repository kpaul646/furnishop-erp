const db = require('../config/database');
const path = require('path');
const fs = require('fs');

async function uploadLogo(req, res) {
  try {
    const organizationId = req.organizationId;
    if (!organizationId) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'No organization' } });
    if (!req.files || !req.files.logo) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'No logo file' } });

    const logo = req.files.logo;
    const ext = path.extname(logo.name);
    const fileName = 'org-' + organizationId + '-' + Date.now() + ext;
    const uploadPath = path.join(__dirname, '..', '..', 'uploads', 'logos', fileName);
    if (!fs.existsSync(path.dirname(uploadPath))) fs.mkdirSync(path.dirname(uploadPath), { recursive: true });
    await logo.mv(uploadPath);
    const logoUrl = '/uploads/logos/' + fileName;
    await db('organizations').where({ id: organizationId }).update({ logo_url: logoUrl });
    res.json({ success: true, data: { logoUrl } });
  } catch (error) { res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } }); }
}

async function getOrganization(req, res) {
  try {
    const organizationId = req.organizationId;
    if (!organizationId) return res.status(400).json({ success: false });
    const org = await db('organizations').where({ id: organizationId }).first();
    if (!org) return res.status(404).json({ success: false });
    res.json({ success: true, data: org });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function updateOrganization(req, res) {
  try {
    const organizationId = req.organizationId;
    if (!organizationId) return res.status(400).json({ success: false });
    const fields = ['name', 'phone', 'email', 'website', 'address', 'till_number', 'paybill_number', 'bank_name', 'bank_account', 'bank_branch'];
    const updates = {};
    for (const f of fields) { if (req.body[f] !== undefined) updates[f] = req.body[f]; }
    await db('organizations').where({ id: organizationId }).update(updates);
    res.json({ success: true, message: 'Updated' });
  } catch (error) { res.status(500).json({ success: false }); }
}

module.exports = { uploadLogo, getOrganization, updateOrganization };
