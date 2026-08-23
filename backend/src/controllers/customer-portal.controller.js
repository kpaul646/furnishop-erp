const db = require('../config/database');

class CustomerPortalController {
  async getMyOrders(req, res) {
    try {
      const orders = await db('orders')
        .where({ customer_id: req.user.sub })
        .orderBy('created_at', 'desc')
        .limit(50);
      
      res.json({ success: true, data: { orders } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getMyOrder(req, res) {
    try {
      const { orderId } = req.params;
      const order = await db('orders')
        .where({ id: orderId, customer_id: req.user.sub })
        .first();
      
      if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
      }
      
      res.json({ success: true, data: { order } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getMyInvoices(req, res) {
    try {
      const invoices = await db('invoices')
        .where({ customer_id: req.user.sub })
        .orderBy('created_at', 'desc');
      
      res.json({ success: true, data: { invoices } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async trackOrder(req, res) {
    try {
      const { orderNumber } = req.params;
      const order = await db('orders')
        .where({ order_number: orderNumber })
        .first();
      
      if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found' });
      }
      
      res.json({ 
        success: true, 
        data: { 
          order_number: order.order_number,
          status: order.status,
          total: order.total,
          created_at: order.created_at,
        } 
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async requestQuote(req, res) {
    try {
      const { productIds, quantities, notes } = req.body;
      
      const [quote] = await db('quotes').insert({
        customer_id: req.user.sub,
        notes,
        status: 'pending',
      }).returning('*');
      
      // Add quote items
      for (let i = 0; i < productIds.length; i++) {
        await db('quote_items').insert({
          quote_id: quote.id,
          product_id: productIds[i],
          quantity: quantities[i],
        });
      }
      
      res.status(201).json({ success: true, data: { quote } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async submitSupportTicket(req, res) {
    try {
      const { subject, description, priority } = req.body;
      
      const [ticket] = await db('cases').insert({
        case_number: 'CASE-' + Date.now(),
        subject,
        description,
        priority: priority || 'normal',
        status: 'new',
        customer_id: req.user.sub,
      }).returning('*');
      
      res.status(201).json({ success: true, data: { ticket } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new CustomerPortalController();
