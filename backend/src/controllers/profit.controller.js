const db = require('../config/database');

async function getProfitReport(req, res) {
  try {
    const { period = 'daily', storeId } = req.query;
    const store = storeId || req.user?.scope?.storeId;

    let groupBy;
    switch (period) {
      case 'weekly': groupBy = db.raw("DATE_TRUNC('week', o.created_at)"); break;
      case 'monthly': groupBy = db.raw("DATE_TRUNC('month', o.created_at)"); break;
      case 'yearly': groupBy = db.raw("DATE_TRUNC('year', o.created_at)"); break;
      default: groupBy = db.raw("DATE(o.created_at)");
    }

    // Profit per period: revenue - cost
    let profitQuery = db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereNot('o.status', 'cancelled')
      .groupBy(groupBy)
      .select(
        groupBy,
        db.raw('COUNT(DISTINCT o.id) as total_orders'),
        db.raw('COALESCE(SUM(oi.total_price), 0) as revenue'),
        db.raw('COALESCE(SUM(p.cost_price * oi.quantity), 0) as cost'),
        db.raw('COALESCE(SUM(oi.total_price) - SUM(p.cost_price * oi.quantity), 0) as profit'),
        db.raw('CASE WHEN SUM(oi.total_price) > 0 THEN ROUND((SUM(oi.total_price) - SUM(p.cost_price * oi.quantity)) / SUM(oi.total_price) * 100, 1) ELSE 0 END as margin_pct')
      )
      .orderBy(groupBy, 'desc')
      .limit(period === 'daily' ? 30 : 12);

    if (store) profitQuery = profitQuery.where('o.store_id', store);
    const profitData = await profitQuery;

    // Summary
    let summaryQuery = db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .whereNot('o.status', 'cancelled')
      .select(
        db.raw('COALESCE(SUM(oi.total_price), 0) as total_revenue'),
        db.raw('COALESCE(SUM(p.cost_price * oi.quantity), 0) as total_cost'),
        db.raw('COALESCE(SUM(oi.total_price) - SUM(p.cost_price * oi.quantity), 0) as total_profit'),
        db.raw('CASE WHEN SUM(oi.total_price) > 0 THEN ROUND((SUM(oi.total_price) - SUM(p.cost_price * oi.quantity)) / SUM(oi.total_price) * 100, 1) ELSE 0 END as margin_pct')
      );
    if (store) summaryQuery = summaryQuery.where('o.store_id', store);
    const summary = await summaryQuery.first();

    res.json({
      success: true,
      data: {
        profitData,
        summary: {
          totalRevenue: parseFloat(summary?.total_revenue || 0),
          totalCost: parseFloat(summary?.total_cost || 0),
          totalProfit: parseFloat(summary?.total_profit || 0),
          marginPct: parseFloat(summary?.margin_pct || 0),
        },
        period,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

module.exports = { getProfitReport };
