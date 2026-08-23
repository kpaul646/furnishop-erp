const db = require('../config/database');
const logger = require('../utils/logger');

async function getAnalytics(req, res) {
  try {
    const { period = 'daily', storeId } = req.query;
    const store = storeId || req.user?.scope?.storeId;
    
    let groupBy;
    switch (period) {
      case 'weekly': groupBy = db.raw("DATE_TRUNC('week', created_at)"); break;
      case 'monthly': groupBy = db.raw("DATE_TRUNC('month', created_at)"); break;
      case 'yearly': groupBy = db.raw("DATE_TRUNC('year', created_at)"); break;
      default: groupBy = db.raw("DATE(created_at)");
    }

    // Sales trend
    let salesQuery = db('orders')
      .whereNot('status', 'cancelled')
      .groupBy(groupBy)
      .select(
        groupBy,
        db.raw('COUNT(*) as total_orders'),
        db.raw('COALESCE(SUM(total), 0) as revenue'),
        db.raw('COALESCE(SUM(CASE WHEN payment_status = \'paid\' THEN total ELSE 0 END), 0) as collected'),
        db.raw('COALESCE(AVG(total), 0) as avg_order_value'),
        db.raw('COUNT(DISTINCT customer_id) as unique_customers')
      )
      .orderBy(groupBy, 'desc')
      .limit(period === 'daily' ? 30 : 12);

    if (store) salesQuery = salesQuery.where('store_id', store);
    const sales = await salesQuery;

    // Payment breakdown
    let paymentQuery = db('orders')
      .whereNot('status', 'cancelled')
      .groupBy('payment_method')
      .select('payment_method', db.raw('COUNT(*) as count'), db.raw('COALESCE(SUM(total), 0) as total'));
    if (store) paymentQuery = paymentQuery.where('store_id', store);
    const paymentBreakdown = await paymentQuery;

    // Today
    const today = new Date().toISOString().split('T')[0];
    let todayQuery = db('orders')
      .whereNot('status', 'cancelled')
      .whereRaw('DATE(created_at) = ?', [today])
      .select(
        db.raw('COUNT(*) as total_orders'),
        db.raw('COALESCE(SUM(total), 0) as total_revenue'),
        db.raw('COUNT(DISTINCT customer_id) as customers'),
        db.raw('COALESCE(SUM(CASE WHEN payment_status = \'paid\' THEN total ELSE 0 END), 0) as collected')
      );
    if (store) todayQuery = todayQuery.where('store_id', store);
    const todaySummary = await todayQuery.first();

    // Recent receipts
    let receiptsQuery = db('orders')
      .join('payments', 'orders.id', 'payments.order_id')
      .where('orders.payment_status', 'paid')
      .select('orders.id', 'orders.order_number', 'orders.total', 'orders.payment_method', 'orders.payment_status', 'orders.created_at', 'payments.transaction_id')
      .orderBy('orders.created_at', 'desc')
      .limit(50);
    if (store) receiptsQuery = receiptsQuery.where('orders.store_id', store);
    const receipts = await receiptsQuery;

    // Top products
    let topProducts = db('order_items')
      .join('products', 'order_items.product_id', 'products.id')
      .groupBy('products.id', 'products.name')
      .select('products.name', db.raw('SUM(order_items.quantity) as total_sold'), db.raw('COALESCE(SUM(order_items.total_price), 0) as revenue'))
      .orderBy('total_sold', 'desc')
      .limit(10);
    const topProductsData = await topProducts;

    // Summary stats
    let summaryQuery = db('orders').whereNot('status', 'cancelled')
      .select(db.raw('COALESCE(SUM(total), 0) as total_revenue'), db.raw('COUNT(*) as total_orders'), db.raw('COALESCE(AVG(total), 0) as avg_order_value'));
    if (store) summaryQuery = summaryQuery.where('store_id', store);
    const summary = await summaryQuery.first();

    res.json({
      success: true,
      data: {
        sales,
        paymentBreakdown,
        todaySummary: {
          orders: parseInt(todaySummary?.total_orders || 0),
          revenue: parseFloat(todaySummary?.total_revenue || 0),
          customers: parseInt(todaySummary?.customers || 0),
          collected: parseFloat(todaySummary?.collected || 0),
        },
        receipts,
        topProducts: topProductsData,
        summary: {
          totalRevenue: parseFloat(summary?.total_revenue || 0),
          totalOrders: parseInt(summary?.total_orders || 0),
          avgOrderValue: parseFloat(summary?.avg_order_value || 0),
        },
        period,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

module.exports = { getAnalytics };
