const db = require('../config/database');
const logger = require('../utils/logger');

/**
 * Inventory Service with atomic operations to prevent overselling.
 * Uses PostgreSQL row-level locking and atomic updates.
 */
class InventoryService {
  /**
   * Atomically deduct stock. Returns success/failure.
   * Uses UPDATE...WHERE with row lock to prevent race conditions.
   */
  async deductStock(productId, storeId, quantity, trx = null) {
    const query = trx || db;
    
    // Atomic update: only deducts if enough stock exists
    const result = await query('inventory')
      .where({ product_id: productId, store_id: storeId })
      .where('quantity', '>=', quantity)
      .decrement('quantity', quantity)
      .update('updated_at', new Date());
    
    if (result === 0) {
      // Either inventory record doesn't exist or insufficient stock
      const current = await query('inventory')
        .where({ product_id: productId, store_id: storeId })
        .first();
      
      return {
        success: false,
        available: current ? current.quantity : 0,
        requested: quantity,
      };
    }
    
    // Get updated quantity
    const updated = await query('inventory')
      .where({ product_id: productId, store_id: storeId })
      .first();
    
    return {
      success: true,
      newQuantity: updated.quantity,
      deducted: quantity,
    };
  }

  /**
   * Atomically add stock (restock, return, transfer in).
   */
  async addStock(productId, storeId, quantity, trx = null) {
    const query = trx || db;
    
    const existing = await query('inventory')
      .where({ product_id: productId, store_id: storeId })
      .first();
    
    if (existing) {
      await query('inventory')
        .where({ id: existing.id })
        .increment('quantity', quantity)
        .update({ updated_at: new Date(), last_restock_at: new Date() });
    } else {
      await query('inventory').insert({
        product_id: productId,
        store_id: storeId,
        quantity: quantity,
        last_restock_at: new Date(),
      });
    }
    
    const updated = await query('inventory')
      .where({ product_id: productId, store_id: storeId })
      .first();
    
    return { success: true, newQuantity: updated.quantity };
  }

  /**
   * Reserve stock for an order (reduces available, adds to reserved).
   * Reservation expires after specified duration.
   */
  async reserveStock(productId, storeId, quantity, orderId, expiresInMinutes = 30, trx = null) {
    // First deduct available stock atomically
    const deductResult = await this.deductStock(productId, storeId, quantity, trx);
    
    if (!deductResult.success) {
      return deductResult;
    }
    
    // Record reservation (in a real system, create a reservations table)
    // For now, we just deduct - the order itself acts as the reservation
    return { success: true, reserved: quantity };
  }

  /**
   * Release reserved stock back to available.
   */
  async releaseStock(productId, storeId, quantity, trx = null) {
    return this.addStock(productId, storeId, quantity, trx);
  }

  /**
   * Check stock availability without reserving.
   */
  async checkStock(productId, storeId) {
    const inventory = await db('inventory')
      .where({ product_id: productId, store_id: storeId })
      .first();
    
    return {
      available: inventory ? inventory.quantity : 0,
      inStock: inventory ? inventory.quantity > 0 : false,
    };
  }

  /**
   * Get low stock items across all stores.
   */
  async getLowStock(threshold = 5) {
    return db('inventory')
      .join('products', 'inventory.product_id', 'products.id')
      .join('stores', 'inventory.store_id', 'stores.id')
      .where('inventory.quantity', '<=', threshold)
      .where('inventory.quantity', '>', 0)
      .select(
        'products.id as product_id',
        'products.name as product_name',
        'products.sku',
        'stores.name as store_name',
        'inventory.quantity'
      )
      .orderBy('inventory.quantity', 'asc');
  }
}

module.exports = new InventoryService();
