const db = require('../config/database');

async function getSalesReport(req, res) {
  try {
    const { period = 'daily', storeId, startDate, endDate } = req.query;
    const store = storeId || req.user?.scope?.storeId;
    
    let dateFormat;
    let groupBy;
    
    switch (period) {
      case 'daily':
        dateFormat = 'YYYY-MM-DD';
        groupBy = db.raw("DATE(created_at)");
        break;
      case 'weekly':
        dateFormat = 'YYYY-WW';
        groupBy = db.raw("DATE_TRUNC('week', created_at)");
        break;
      case 'monthly':
        dateFormat = 'YYYY-MM';
        groupBy = db.raw("DATE_TRUNC('month', created_at)");
        break;
      case 'yearly':
        dateFormat = 'YYYY';
        groupBy = db.raw("DATE_TRUNC('year', created_at)");
        break;
      default:
        groupBy = db.raw("DATE(created_at)");
    }

    let query = db('orders')
      .where('status', '!=', 'cancelled')
      .groupBy(groupBy)
      .select(
        groupBy,
        db.raw('COUNT(*) as total_orders'),
        db.raw('COALESCE(SUM(CASE WHEN status = \'completed\' OR status = \'delivered\' THEN total ELSE 0 END), 0) as revenue'),
        db.raw('COALESCE(SUM(CASE WHEN payment_status = \'paid\' THEN total ELSE 0 END), 0) as collected'),
        db.raw('COALESCE(SUM(CASE WHEN payment_status != \'paid\' AND payment_status != \'refunded\' THEN total ELSE 0 END), 0) as pending'),
        db.raw('COALESCE(AVG(total), 0) as avg_order_value'),
        db.raw('COUNT(DISTINCT customer_id) as unique_customers')
      )
      .orderBy(groupBy, 'desc')
      .limit(period === 'daily' ? 30 : period === 'weekly' ? 12 : 12);

    if (store) query = query.where('store_id', store);
    if (startDate) query = query.where('created_at', '>=', startDate);
    if (endDate) query = query.where('created_at', '<=', endDate);

    const sales = await query;

    // Payment method breakdown
    let paymentQuery = db('orders')
      .where('status', '!=', 'cancelled')
      .groupBy('payment_method')
      .select('payment_method', db.raw('COUNT(*) as count'), db.raw('COALESCE(SUM(total), 0) as total'));

    if (store) paymentQuery = paymentQuery.where('store_id', store);
    if (startDate) paymentQuery = paymentQuery.where('created_at', '>=', startDate);
    if (endDate) paymentQuery = paymentQuery.where('created_at', '<=', endDate);

    const paymentBreakdown = await paymentQuery;

    // Today's summary
    const today = new Date().toISOString().split('T')[0];
    let todayQuery = db('orders')
      .where('status', '!=', 'cancelled')
      .whereRaw('DATE(created_at) = ?', [today])
      .select(
        db.raw('COUNT(*) as total_orders'),
        db.raw('COALESCE(SUM(total), 0) as total_revenue'),
        db.raw('COUNT(DISTINCT customer_id) as customers')
      );

    if (store) todayQuery = todayQuery.where('store_id', store);
    const todaySummary = await todayQuery.first();

    // POS receipts (last 50)
    let receiptsQuery = db('orders')
      .join('payments', 'orders.id', 'payments.order_id')
      .where('orders.status', 'completed')
      .select(
        'orders.id', 'orders.order_number', 'orders.total', 'orders.payment_method',
        'orders.payment_status', 'orders.created_at', 'payments.transaction_id'
      )
      .orderBy('orders.created_at', 'desc')
      .limit(50);

    if (store) receiptsQuery = receiptsQuery.where('orders.store_id', store);
    const receipts = await receiptsQuery;

    res.json({
      success: true,
      data: {
        sales,
        paymentBreakdown,
        todaySummary: {
          orders: parseInt(todaySummary?.total_orders || 0),
          revenue: parseFloat(todaySummary?.total_revenue || 0),
          customers: parseInt(todaySummary?.customers || 0),
        },
        receipts,
        period,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

module.exports = { getSalesReport };
