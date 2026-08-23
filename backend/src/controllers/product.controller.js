const db = require('../config/database');
const auditService = require('../services/audit.service');
const logger = require('../utils/logger');

async function createCategory(req, res) {
  try {
    const { name, description, imageUrl, parentId } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name is required' });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existing = await db('categories').where({ slug }).first();
    if (existing) return res.status(409).json({ error: 'Category exists' });
    const [category] = await db('categories').insert({ name, slug, description, image_url: imageUrl, parent_id: parentId || null }).returning('*');
    res.status(201).json({ message: 'Category created', category });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function listCategories(req, res) {
  try {
    const categories = await db('categories').where({ is_active: true }).select('*').orderBy('name');
    res.json({ categories, total: categories.length });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function createProduct(req, res) {
  try {
    const { sku, name, description, categoryId, costPrice, sellingPrice, unit, dimensions, material, color, images, attributes } = req.body;
    if (!sku || !name || !costPrice || !sellingPrice) return res.status(400).json({ error: 'SKU, name, cost price, and selling price required' });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + sku.toLowerCase();
    const existing = await db('products').where({ sku }).first();
    if (existing) return res.status(409).json({ error: 'SKU exists' });
    const [product] = await db('products').insert({ sku, name, slug, description, category_id: categoryId || null, cost_price: costPrice, selling_price: sellingPrice, unit: unit || 'piece', dimensions: dimensions || null, material: material || null, color: color || null, images: images || [], attributes: attributes || {}, is_active: true }).returning('*');
    res.status(201).json({ message: 'Product created', product });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function listProducts(req, res) {
  try {
    const { categoryId, search, page = 1, limit = 20 } = req.query;
    
    let query = db('products')
    if (req.organizationId) { query = query.where('products.organization_id', req.organizationId); }
    query = query.leftJoin('categories', 'products.category_id', 'categories.id')
      .leftJoin('inventory', 'products.id', 'inventory.product_id')
      .where('products.is_active', true)
      .groupBy('products.id', 'categories.name')
      .select('products.*', 'categories.name as category_name', db.raw('COALESCE(SUM(inventory.quantity), 0) as total_stock'));

    if (categoryId) query = query.where('products.category_id', categoryId);
    if (search) query = query.where(function() { this.where('products.name', 'ilike', '%' + search + '%').orWhere('products.sku', 'ilike', '%' + search + '%'); });

    const offset = (page - 1) * limit;
    const products = await query.limit(limit).offset(offset).orderBy('products.created_at', 'desc');
        let countQuery = db('products').where('is_active', true);
    if (req.organizationId) { countQuery = countQuery.where('organization_id', req.organizationId); }
    const total = await countQuery.count('id as count').first();

    res.json({ products, total: parseInt(total.count), page: parseInt(page), limit: parseInt(limit) });
  } catch (error) { res.status(500).json({ error: error.message }); }
}

async function getProduct(req, res) {
  try {
    const product = await db('products').leftJoin('categories', 'products.category_id', 'categories.id').where('products.id', req.params.id).select('products.*', 'categories.name as category_name').first();
    if (!product) return res.status(404).json({ error: 'Not found' });
    const inventory = await db('inventory').join('stores', 'inventory.store_id', 'stores.id').where('inventory.product_id', product.id).select('inventory.id', 'inventory.quantity', 'inventory.location_in_store', 'stores.id as store_id', 'stores.name as store_name');
    res.json({ product, inventory });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function updateProduct(req, res) {
  try {
    const updates = { updated_at: new Date() };
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.categoryId !== undefined) updates.category_id = req.body.categoryId;
    if (req.body.costPrice !== undefined) updates.cost_price = req.body.costPrice;
    if (req.body.sellingPrice !== undefined) updates.selling_price = req.body.sellingPrice;
    if (req.body.material !== undefined) updates.material = req.body.material;
    if (req.body.color !== undefined) updates.color = req.body.color;
    if (req.body.dimensions !== undefined) updates.dimensions = req.body.dimensions;
    if (req.body.images !== undefined) updates.images = req.body.images;
    if (req.body.isFeatured !== undefined) updates.is_featured = req.body.isFeatured;
    if (req.body.isActive !== undefined) updates.is_active = req.body.isActive;
    await db('products').where({ id: req.params.id }).update(updates);
    const product = await db('products').where({ id: req.params.id }).first();
    res.json({ message: 'Updated', product });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function deleteProduct(req, res) {
  try {
    await db('products').where({ id: req.params.id }).update({ is_active: false, updated_at: new Date() });
    res.json({ message: 'Deleted' });
  } catch (error) { res.status(500).json({ error: 'Failed' }); }
}

async function addInventory(req, res) {
  try {
    const { storeId, quantity, locationInStore } = req.body;
    const productId = req.params.id;
    if (!storeId || quantity === undefined) return res.status(400).json({ error: 'Store ID and quantity required' });
    const existing = await db('inventory').where({ product_id: productId, store_id: storeId }).first();
    let inventory;
    if (existing) {
      const newQty = existing.quantity + parseInt(quantity);
      await db('inventory').where({ id: existing.id }).update({ quantity: newQty, location_in_store: locationInStore || existing.location_in_store, last_restock_at: new Date(), updated_at: new Date() });
      inventory = { ...existing, quantity: newQty };
    } else {
      [inventory] = await db('inventory').insert({ product_id: productId, store_id: storeId, quantity: parseInt(quantity), location_in_store: locationInStore || null, last_restock_at: new Date() }).returning('*');
    }
    await db('inventory_transactions').insert({ inventory_id: inventory.id, transaction_type: 'restock', quantity: parseInt(quantity), balance_after: inventory.quantity, reference_type: 'manual', performed_by: req.user.sub });
    res.status(201).json({ message: 'Inventory added', inventory });
  } catch (error) { res.status(500).json({ error: error.message }); }
}

module.exports = { createCategory, listCategories, createProduct, listProducts, getProduct, updateProduct, deleteProduct, addInventory };



