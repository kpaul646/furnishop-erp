const db = require('../config/database');
const logger = require('../utils/logger');

async function getDashboardStats(req, res) {
  try {
    // Total products
    const productCount = await db('products').where({ is_active: true }).count('id as total').first();
    
    // Total orders
    const orderCount = await db('orders').count('id as total').first();
    
    // Active stores
    const storeCount = await db('stores').where({ is_active: true }).count('id as total').first();
    
    // Total revenue (completed orders)
    const revenue = await db('orders')
      .where({ status: 'completed' })
      .sum('total as total_revenue')
      .first();
    
    // Revenue by store
    const storeRevenue = await db('orders')
      .join('stores', 'orders.store_id', 'stores.id')
      .where({ 'orders.status': 'completed' })
      .groupBy('stores.id', 'stores.name')
      .select('stores.id', 'stores.name', db.raw('COALESCE(SUM(orders.total), 0) as revenue'), db.raw('COUNT(orders.id) as order_count'))
      .orderBy('revenue', 'desc');
    
    // Total inventory value
    const inventoryValue = await db('inventory')
      .join('products', 'inventory.product_id', 'products.id')
      .where('inventory.quantity', '>', 0)
      .select(db.raw('COALESCE(SUM(inventory.quantity * products.selling_price), 0) as total_value'))
      .first();
    
    // Today's sales
    const today = new Date().toISOString().split('T')[0];
    const todaySales = await db('orders')
      .where({ status: 'completed' })
      .whereRaw('DATE(created_at) = ?', [today])
      .sum('total as total')
      .first();
    
    // Low stock products
    const lowStock = await db('inventory')
      .join('products', 'inventory.product_id', 'products.id')
      .where('inventory.quantity', '>', 0)
      .where('inventory.quantity', '<=', 5)
      .count('inventory.id as total')
      .first();

    res.json({
      products: parseInt(productCount.total),
      orders: parseInt(orderCount.total),
      stores: parseInt(storeCount.total),
      totalRevenue: parseFloat(revenue.total_revenue) || 0,
      inventoryValue: parseFloat(inventoryValue.total_value) || 0,
      todaySales: parseFloat(todaySales.total) || 0,
      lowStockItems: parseInt(lowStock.total) || 0,
      storeRevenue: storeRevenue.map(s => ({
        id: s.id,
        name: s.name,
        revenue: parseFloat(s.revenue),
        orders: parseInt(s.order_count),
      })),
    });
  } catch (error) {
    logger.error('Dashboard stats failed', { error: error.message });
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
}

module.exports = { getDashboardStats };
