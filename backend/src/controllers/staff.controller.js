const db = require('../config/database');

async function getStaffDashboard(req, res) {
  try {
    const storeId = req.user.scope?.storeId;
    const today = new Date().toISOString().split('T')[0];

    // Today's sales for this store
    const todaySales = await db('orders')
      .where({ store_id: storeId, status: 'completed' })
      .whereRaw('DATE(created_at) = ?', [today])
      .select(db.raw('COUNT(*) as count'), db.raw('COALESCE(SUM(total), 0) as total'))
      .first();

    // Pending orders
    const pendingOrders = await db('orders')
      .where({ store_id: storeId })
      .whereIn('status', ['pending', 'confirmed', 'processing'])
      .count('id as count')
      .first();

    // Low stock for this store
    const lowStock = await db('inventory')
      .join('products', 'inventory.product_id', 'products.id')
      .where({ 'inventory.store_id': storeId })
      .where('inventory.quantity', '<=', 5)
      .where('inventory.quantity', '>', 0)
      .count('inventory.id as count')
      .first();

    // Recent orders
    const recentOrders = await db('orders')
      .where({ store_id: storeId })
      .orderBy('created_at', 'desc')
      .limit(10)
      .select('id', 'order_number', 'total', 'status', 'payment_status', 'created_at');

    res.json({
      success: true,
      data: {
        todaySales: parseFloat(todaySales.total) || 0,
        todayOrders: parseInt(todaySales.count) || 0,
        pendingOrders: parseInt(pendingOrders.count) || 0,
        lowStock: parseInt(lowStock.count) || 0,
        recentOrders,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

module.exports = { getStaffDashboard };
