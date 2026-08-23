const db = require('../config/database');
const encryption = require('../utils/encryption');
const auditService = require('../services/audit.service');
const logger = require('../utils/logger');

async function createStore(req, res) {
  try {
    const { name, code, address, phone, region } = req.body;
    if (!name || !code || !address) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Name, code, and address required' } });
    const existing = await db('stores').where({ code }).first();
    if (existing) return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'Store code exists' } });
    const [store] = await db('stores').insert({ name, code, address_encrypted: encryption.encrypt(address), phone_encrypted: phone ? encryption.encrypt(phone) : null, region, is_active: true }).returning(['id', 'name', 'code', 'region', 'is_active', 'created_at']);
    res.status(201).json({ success: true, message: 'Store created', data: { store } });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function listStores(req, res) {
  try {
    const stores = await db('stores').where({ is_active: true }).select('id', 'name', 'code', 'region', 'is_active', 'created_at');
    res.json({ success: true, data: { stores } });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function getStore(req, res) {
  try {
    const store = await db('stores').where({ id: req.params.id }).first();
    if (!store) return res.status(404).json({ success: false });
    res.json({ success: true, data: { store } });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function updateStore(req, res) {
  try {
    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.address) updates.address_encrypted = encryption.encrypt(req.body.address);
    if (req.body.phone) updates.phone_encrypted = encryption.encrypt(req.body.phone);
    if (req.body.region !== undefined) updates.region = req.body.region;
    if (req.body.is_active !== undefined) updates.is_active = req.body.is_active;
    await db('stores').where({ id: req.params.id }).update(updates);
    res.json({ success: true, message: 'Updated' });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function assignStaff(req, res) {
  try {
    const { userId, roleName } = req.body;
    const role = await db('roles').where({ name: roleName }).first();
    if (!role) return res.status(404).json({ success: false });
    await db('user_roles').insert({ user_id: userId, role_id: role.id, scope_type: 'store', store_id: req.params.id, granted_by: req.user.sub });
    res.status(201).json({ success: true, message: 'Staff assigned' });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function listStaff(req, res) {
  try {
    const staff = await db('user_roles').join('users', 'user_roles.user_id', 'users.id').join('roles', 'user_roles.role_id', 'roles.id').where({ 'user_roles.store_id': req.params.id }).select('users.id', 'users.email', 'roles.name as role_name');
    res.json({ success: true, data: { staff } });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function removeStaff(req, res) {
  try {
    await db('user_roles').where({ store_id: req.params.id, user_id: req.params.userId }).update({ expires_at: new Date() });
    res.json({ success: true, message: 'Removed' });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function getStoreDashboard(req, res) {
  try {
    const storeId = req.params.id;
    const store = await db('stores').where({ id: storeId }).first();
    if (!store) return res.status(404).json({ success: false });

    const inventory = await db('inventory').join('products', 'inventory.product_id', 'products.id').where('inventory.store_id', storeId).where('inventory.quantity', '>', 0).select('products.id', 'products.name', 'products.sku', 'products.selling_price', 'products.images', 'inventory.quantity', 'inventory.location_in_store');
    const outOfStock = await db('inventory').join('products', 'inventory.product_id', 'products.id').where('inventory.store_id', storeId).where('inventory.quantity', '<=', 0).select('products.id', 'products.name', 'products.sku', 'products.selling_price', 'inventory.quantity');
    const orders = await db('orders').join('users', 'orders.customer_id', 'users.id').where('orders.store_id', storeId).select('orders.*', 'users.email as customer_email').orderBy('orders.created_at', 'desc').limit(50);
    const staff = await db('user_roles').join('users', 'user_roles.user_id', 'users.id').join('roles', 'user_roles.role_id', 'roles.id').where('user_roles.store_id', storeId).select('users.id', 'users.email', 'roles.name as role_name');
    const today = new Date().toISOString().split('T')[0];
    const todayStats = await db('orders').where({ store_id: storeId }).whereNot('status', 'cancelled').whereRaw('DATE(created_at) = ?', [today]).select(db.raw('COUNT(*) as total_orders'), db.raw('COALESCE(SUM(total), 0) as revenue'), db.raw('COUNT(DISTINCT customer_id) as customers')).first();
    const monthlyRevenue = await db('orders').where({ store_id: storeId }).whereNot('status', 'cancelled').whereRaw("DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())").select(db.raw('COALESCE(SUM(total), 0) as total')).first();
    const transfers = await db('stock_transfers').join('stores as from_store', 'stock_transfers.from_store_id', 'from_store.id').join('stores as to_store', 'stock_transfers.to_store_id', 'to_store.id').where(function() { this.where('stock_transfers.from_store_id', storeId).orWhere('stock_transfers.to_store_id', storeId); }).select('stock_transfers.*', 'from_store.name as from_store_name', 'to_store.name as to_store_name').orderBy('stock_transfers.created_at', 'desc').limit(20);

    res.json({ success: true, data: { store, inventory: { inStock: inventory, outOfStock }, orders, staff, todayStats: { orders: parseInt(todayStats?.total_orders || 0), revenue: parseFloat(todayStats?.revenue || 0), customers: parseInt(todayStats?.customers || 0) }, monthlyRevenue: parseFloat(monthlyRevenue?.total || 0), transfers } });
  } catch (error) { res.status(500).json({ success: false }); }
}

module.exports = { createStore, listStores, getStore, updateStore, assignStaff, listStaff, removeStaff, getStoreDashboard };
