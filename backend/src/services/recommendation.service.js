const db = require('../config/database');

class RecommendationService {
  async getRecommendedProducts(productId, limit = 4) {
    const product = await db('products').where({ id: productId }).first();
    if (!product) return [];

    // Find products in same category
    const sameCategory = await db('products')
      .where({ category_id: product.category_id, is_active: true })
      .whereNot({ id: productId })
      .limit(limit)
      .select('*');

    // Find products with similar price range
    const priceRange = await db('products')
      .where({ is_active: true })
      .whereNot({ id: productId })
      .whereBetween('selling_price', [product.selling_price * 0.7, product.selling_price * 1.3])
      .limit(limit)
      .select('*');

    // Also bought together (from order history)
    const alsoBought = await db('order_items as oi1')
      .join('order_items as oi2', 'oi1.order_id', 'oi2.order_id')
      .join('products as p', 'oi2.product_id', 'p.id')
      .where('oi1.product_id', productId)
      .where('oi2.product_id', '!=', productId)
      .where('p.is_active', true)
      .groupBy('p.id')
      .orderBy(db.raw('COUNT(*)'), 'desc')
      .limit(limit)
      .select('p.*', db.raw('COUNT(*) as times_bought_together'));

    return [...new Map([...alsoBought, ...sameCategory, ...priceRange].map(p => [p.id, p])).values()].slice(0, limit);
  }

  async getTrendingProducts(limit = 8) {
    const trending = await db('order_items')
      .join('products', 'order_items.product_id', 'products.id')
      .where('products.is_active', true)
      .where('order_items.created_at', '>=', db.raw("NOW() - INTERVAL '30 days'"))
      .groupBy('products.id')
      .orderBy(db.raw('SUM(order_items.quantity)'), 'desc')
      .limit(limit)
      .select('products.*', db.raw('SUM(order_items.quantity) as total_sold'));

    return trending;
  }
}

module.exports = new RecommendationService();
