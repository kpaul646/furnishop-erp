const db = require('../config/database');
const encryption = require('../utils/encryption');

function generateOrderNumber() {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return 'ORD-' + y + m + d + '-' + rand;
}

async function createOrder(req, res) {
  const trx = await db.transaction();
  try {
    const { customerId, storeId, items, shippingAddress, notes, paymentMethod } = req.body;
    
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await trx('products').where({ id: item.productId }).first();
      if (!product) { await trx.rollback(); return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } }); }

      const inventory = await trx('inventory').where({ product_id: item.productId, store_id: storeId }).first();
      if (!inventory || inventory.quantity < item.quantity) {
        await trx.rollback();
        return res.status(400).json({ success: false, error: { code: 'INSUFFICIENT_STOCK', message: 'Not enough stock' } });
      }

      const totalPrice = parseFloat(product.selling_price) * item.quantity;
      subtotal += totalPrice;
      orderItems.push({ product_id: item.productId, product_name: product.name, product_sku: product.sku, quantity: item.quantity, unit_price: product.selling_price, total_price: totalPrice });
    }

    const orderNumber = generateOrderNumber();
    const [order] = await trx('orders').insert({
      order_number: orderNumber, customer_id: customerId, store_id: storeId,
      status: 'pending', subtotal, tax: 0, discount: 0, total: subtotal,
      payment_status: 'pending', payment_method: paymentMethod || null,
      notes: notes || null, shipping_address_encrypted: shippingAddress ? encryption.encrypt(shippingAddress) : null,
      delivery_status: 'pending', created_by: req.user.sub,
    }).returning('*');

    for (const item of orderItems) {
      await trx('order_items').insert({ ...item, order_id: order.id });
    }

    for (const item of items) {
      await trx('inventory').where({ product_id: item.productId, store_id: storeId }).decrement('quantity', item.quantity);
    }

    await trx('order_status_history').insert({ order_id: order.id, status: 'pending', note: 'Order created', changed_by: req.user.sub });
    await trx.commit();

        // Generate invoice immediately for all orders
    try {
      const invoiceService = require('../services/invoice.service');
      await invoiceService.createInvoice(order.id, 'KE');
    } catch (e) {
      // Don't fail the order if invoice fails
    }

    res.status(201).json({ success: true, message: 'Order created', data: { order } });
  } catch (error) {
    await trx.rollback();
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
  }
}

async function listOrders(req, res) {
  try {
    const orders = await db('orders').join('users', 'orders.customer_id', 'users.id').join('stores', 'orders.store_id', 'stores.id').select('orders.*', 'users.email as customer_email', 'stores.name as store_name').orderBy('orders.created_at', 'desc');
    res.json({ success: true, data: { orders } });
  } catch (error) { res.status(500).json({ success: false }); }
}

async function getOrder(req, res) { try { const order = await db('orders').where('orders.id', req.params.id).first(); if (!order) return res.status(404).json({ success: false }); res.json({ success: true, data: { order } }); } catch (e) { res.status(500).json({ success: false }); } }
async function updateStatus(req, res) { try { await db('orders').where({ id: req.params.id }).update({ status: req.body.status, updated_at: new Date() }); res.json({ success: true }); } catch (e) { res.status(500).json({ success: false }); } }
async function recordPayment(req, res) { try { await db('payments').insert({ order_id: req.params.id, amount: req.body.amount, payment_method: req.body.paymentMethod, status: 'completed', received_by: req.user.sub }); await db('orders').where({ id: req.params.id }).update({ payment_status: 'paid' }); res.json({ success: true }); } catch (e) { res.status(500).json({ success: false }); } }

module.exports = { createOrder, listOrders, getOrder, updateStatus, recordPayment };
