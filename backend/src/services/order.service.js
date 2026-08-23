const db = require('../config/database');
const encryption = require('../utils/encryption');
const inventoryService = require('./inventory.service');
const logger = require('../utils/logger');

class OrderService {
  generateOrderNumber(prefix = 'ORD') {
    const date = new Date();
    const y = date.getFullYear().toString().slice(-2);
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return prefix + '-' + y + m + d + '-' + rand;
  }

  /**
   * Create order with full transaction support.
   * Atomic: inventory deduction + order creation + audit trail
   */
  async createOrder({ customerId, storeId, items, shippingAddress, notes, paymentMethod, createdBy }) {
    const trx = await db.transaction();
    
    try {
      // Validate items exist and check stock
      let subtotal = 0;
      const orderItems = [];

      for (const item of items) {
        const product = await trx('products').where({ id: item.productId }).first();
        if (!product) {
          await trx.rollback();
          return { success: false, error: 'Product not found: ' + item.productId };
        }

        // Atomic stock deduction
        const deductResult = await inventoryService.deductStock(
          item.productId, storeId, item.quantity, trx
        );

        if (!deductResult.success) {
          await trx.rollback();
          return {
            success: false,
            error: 'Insufficient stock for: ' + product.name,
            available: deductResult.available,
            requested: item.quantity,
          };
        }

        const totalPrice = parseFloat(product.selling_price) * item.quantity;
        subtotal += totalPrice;

        orderItems.push({
          product_id: item.productId,
          product_name: product.name,
          product_sku: product.sku,
          quantity: item.quantity,
          unit_price: product.selling_price,
          total_price: totalPrice,
        });

        // Log inventory transaction
        await trx('inventory_transactions').insert({
          inventory_id: deductResult.inventoryId || item.productId,
          transaction_type: 'sale',
          quantity: -item.quantity,
          balance_after: deductResult.newQuantity,
          reference_type: 'order',
          notes: 'Order pending',
          performed_by: createdBy,
        });
      }

      const total = subtotal;
      const orderNumber = this.generateOrderNumber('ORD');

      // Create order
      const [order] = await trx('orders').insert({
        order_number: orderNumber,
        customer_id: customerId,
        store_id: storeId,
        status: 'pending',
        subtotal,
        tax: 0,
        discount: 0,
        total,
        payment_status: 'pending',
        payment_method: paymentMethod || null,
        notes: notes || null,
        shipping_address_encrypted: shippingAddress ? encryption.encrypt(shippingAddress) : null,
        delivery_status: 'pending',
        created_by: createdBy,
      }).returning('*');

      // Create order items
      for (const item of orderItems) {
        await trx('order_items').insert({ ...item, order_id: order.id });
      }

      // Create status history
      await trx('order_status_history').insert({
        order_id: order.id,
        status: 'pending',
        note: 'Order created',
        changed_by: createdBy,
      });

      await trx.commit();
      
      return { success: true, order };
    } catch (error) {
      await trx.rollback();
      logger.error('Order creation failed', { error: error.message });
      return { success: false, error: 'Failed to create order' };
    }
  }

  /**
   * Get order with items and history
   */
  async getOrder(orderId) {
    const order = await db('orders')
      .join('users', 'orders.customer_id', 'users.id')
      .join('stores', 'orders.store_id', 'stores.id')
      .where('orders.id', orderId)
      .select('orders.*', 'users.email as customer_email', 'stores.name as store_name')
      .first();

    if (!order) return null;

    const items = await db('order_items').where({ order_id: orderId });
    const history = await db('order_status_history')
      .where({ order_id: orderId })
      .orderBy('created_at', 'asc');

    return { order, items, history };
  }

  /**
   * Update order status with validation
   */
  async updateStatus(orderId, newStatus, note, changedBy) {
    const VALID_TRANSITIONS = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['processing', 'cancelled'],
      'processing': ['dispatched', 'cancelled'],
      'dispatched': ['delivered'],
      'delivered': [],
      'cancelled': [],
    };

    const order = await db('orders').where({ id: orderId }).first();
    if (!order) return { success: false, error: 'Order not found' };

    const allowedTransitions = VALID_TRANSITIONS[order.status] || [];
    if (!allowedTransitions.includes(newStatus)) {
      return {
        success: false,
        error: 'Cannot transition from ' + order.status + ' to ' + newStatus,
      };
    }

    const updates = { status: newStatus, updated_at: new Date() };
    if (newStatus === 'delivered') {
      updates.delivery_status = 'delivered';
    }

    await db('orders').where({ id: orderId }).update(updates);
    await db('order_status_history').insert({
      order_id: orderId,
      status: newStatus,
      note: note || null,
      changed_by: changedBy,
    });

    return { success: true, newStatus };
  }

  /**
   * List orders with optional filters
   */
  async listOrders(filters = {}) {
    const { status, storeId, customerId, page = 1, limit = 20 } = filters;
    
    let query = db('orders')
      .join('users', 'orders.customer_id', 'users.id')
      .join('stores', 'orders.store_id', 'stores.id')
      .select('orders.*', 'users.email as customer_email', 'stores.name as store_name');

    if (status) query = query.where('orders.status', status);
    if (storeId) query = query.where('orders.store_id', storeId);
    if (customerId) query = query.where('orders.customer_id', customerId);

    const offset = (page - 1) * limit;
    const orders = await query
      .limit(limit)
      .offset(offset)
      .orderBy('orders.created_at', 'desc');

    const countResult = await db('orders').count('id as total').first();

    return {
      orders,
      total: parseInt(countResult.total),
      page: parseInt(page),
      limit: parseInt(limit),
    };
  }
}

module.exports = new OrderService();
