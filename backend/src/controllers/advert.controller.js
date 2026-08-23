const db = require('../config/database');
const logger = require('../utils/logger');

async function createAdvert(req, res) {
  try {
    const { title, type, content, imageUrl, targetUrl, placement, priority, startDate, endDate } = req.body;
    if (!title || !type || !placement) return res.status(400).json({ error: 'Title, type, and placement required' });
    const [advert] = await db('adverts').insert({ title, type, content, image_url: imageUrl, target_url: targetUrl, placement, priority: priority || 0, start_date: startDate || null, end_date: endDate || null, is_active: true, created_by: req.user.sub }).returning('*');
    res.status(201).json({ message: 'Advert created', advert });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function listAdverts(req, res) {
  try {
    const adverts = await db('adverts').orderBy('priority', 'desc');
    res.json({ adverts });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function getActiveAdverts(req, res) {
  try {
    const now = new Date();
    const adverts = await db('adverts').where({ is_active: true })
      .where(function() { this.whereNull('start_date').orWhere('start_date', '<=', now); })
      .where(function() { this.whereNull('end_date').orWhere('end_date', '>=', now); })
      .orderBy('priority', 'desc').select('id', 'title', 'type', 'content', 'image_url', 'target_url', 'placement');
    res.json({ adverts });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function updateAdvert(req, res) {
  try {
    const updates = {};
    const fields = ['title', 'type', 'content', 'image_url', 'target_url', 'placement', 'priority', 'start_date', 'end_date', 'is_active'];
    for (const f of fields) { if (req.body[f] !== undefined) updates[f] = req.body[f]; }
    updates.updated_at = new Date();
    await db('adverts').where({ id: req.params.id }).update(updates);
    res.json({ message: 'Updated' });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function createPromotion(req, res) {
  try {
    const { name, type, discountPercent, discountAmount, categoryId, productId, startDate, endDate } = req.body;
    if (!name || !type) return res.status(400).json({ error: 'Name and type required' });
    const [promo] = await db('promotions').insert({ name, type, discount_percent: discountPercent, discount_amount: discountAmount, category_id: categoryId || null, product_id: productId || null, start_date: startDate || null, end_date: endDate || null, is_active: true, created_by: req.user.sub }).returning('*');
    res.status(201).json({ message: 'Promotion created', promotion: promo });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function getActivePromotions(req, res) {
  try {
    const now = new Date();
    const promotions = await db('promotions')
      .where({ is_active: true })
      .where(function() { this.whereNull('start_date').orWhere('start_date', '<=', now); })
      .where(function() { this.whereNull('end_date').orWhere('end_date', '>=', now); })
      .select('id', 'name', 'type', 'discount_percent', 'discount_amount', 'product_id', 'category_id');
    res.json({ promotions });
  } catch (error) {
    console.error('PROMO ERROR:', error.message);
    res.status(500).json({ error: error.message });
  }
}

module.exports = { createAdvert, listAdverts, getActiveAdverts, updateAdvert, createPromotion, getActivePromotions };
