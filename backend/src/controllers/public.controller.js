const db = require('../config/database');
const logger = require('../utils/logger');

async function getCategories(req, res) {
  try {
    const categories = await db('categories')
      .where({ is_active: true })
      .select('id', 'name', 'slug', 'description', 'image_url')
      .orderBy('name');

    // Single query instead of N+1
    const counts = await db('products')
      .where({ is_active: true })
      .whereIn('category_id', categories.map(c => c.id))
      .groupBy('category_id')
      .select('category_id', db.raw('COUNT(id) as total'));

    const countMap = {};
    counts.forEach(c => { countMap[c.category_id] = parseInt(c.total); });
    categories.forEach(c => { c.productCount = countMap[c.id] || 0; });

    res.json({ categories });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function getProducts(req, res) {
  try {
    const { categoryId, search, page = 1, limit = 12 } = req.query;
    
    let query = db('products')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.is_active', true)
      .select('products.*', 'categories.name as category_name', 'categories.slug as category_slug');
    
    if (categoryId) query = query.where('products.category_id', categoryId);
    if (search) {
      query = query.where(function() {
        this.where('products.name', 'ilike', '%' + search + '%')
            .orWhere('products.description', 'ilike', '%' + search + '%');
      });
    }
    
    const offset = (page - 1) * limit;
    
    // Single query for products with stock - JOIN instead of N+1
    const products = await query
      .select(
        db.raw('COALESCE(SUM(inventory.quantity), 0) as total_stock')
      )
      .leftJoin('inventory', 'products.id', 'inventory.product_id')
      .groupBy('products.id', 'categories.name', 'categories.slug')
      .limit(limit)
      .offset(offset)
      .orderBy('products.created_at', 'desc');

    // Single count query that respects filters
    let countQuery = db('products').where('products.is_active', true);
    if (categoryId) countQuery = countQuery.where('products.category_id', categoryId);
    if (search) {
      countQuery = countQuery.where(function() {
        this.where('products.name', 'ilike', '%' + search + '%')
            .orWhere('products.description', 'ilike', '%' + search + '%');
      });
    }
    const countResult = await countQuery.count('id as total').first();

    // Transform results
    const result = products.map(p => ({
      ...p,
      totalStock: parseInt(p.total_stock) || 0,
      inStock: (parseInt(p.total_stock) || 0) > 0,
    }));

    res.json({
      products: result,
      total: parseInt(countResult.total),
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(parseInt(countResult.total) / limit),
    });
  } catch (error) {
    logger.error('Public products failed', { error: error.message });
    res.status(500).json({ error: 'Failed' });
  }
}

async function getProductBySlug(req, res) {
  try {
    const product = await db('products')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.slug', req.params.slug)
      .where('products.is_active', true)
      .select('products.*', 'categories.name as category_name')
      .first();
    
    if (!product) return res.status(404).json({ error: 'Not found' });

    const stockByStore = await db('inventory')
      .join('stores', 'inventory.store_id', 'stores.id')
      .where('inventory.product_id', product.id)
      .where('inventory.quantity', '>', 0)
      .select('stores.id as store_id', 'stores.name as store_name', 'inventory.quantity');
    
    const totalStock = stockByStore.reduce((sum, s) => sum + parseInt(s.quantity), 0);

    res.json({ product: { ...product, totalStock, inStock: totalStock > 0, stockByStore } });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function getStores(req, res) {
  try {
    const stores = await db('stores')
      .where({ is_active: true })
      .select('id', 'name', 'code', 'region');

    // Single query instead of N+1
    const counts = await db('inventory')
      .where('quantity', '>', 0)
      .whereIn('store_id', stores.map(s => s.id))
      .groupBy('store_id')
      .select('store_id', db.raw('COUNT(id) as total'));
    
    const countMap = {};
    counts.forEach(c => { countMap[c.store_id] = parseInt(c.total); });
    stores.forEach(s => { s.productCount = countMap[s.id] || 0; });

    res.json({ stores });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function getFeatured(req, res) {
  try {
    const products = await db('products')
      .where({ is_active: true, is_featured: true })
      .select('id', 'sku', 'name', 'slug', 'description', 'selling_price', 'images', 'material', 'color')
      .limit(8)
      .orderBy('created_at', 'desc');

    // Single query for stock
    const stocks = await db('inventory')
      .whereIn('product_id', products.map(p => p.id))
      .groupBy('product_id')
      .select('product_id', db.raw('COALESCE(SUM(quantity), 0) as total'));
    
    const stockMap = {};
    stocks.forEach(s => { stockMap[s.product_id] = parseInt(s.total); });
    products.forEach(p => {
      p.totalStock = stockMap[p.id] || 0;
      p.inStock = p.totalStock > 0;
    });

    res.json({ products });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

module.exports = { getCategories, getProducts, getProductBySlug, getStores, getFeatured };
