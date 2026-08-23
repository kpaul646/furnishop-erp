const db = require('../config/database');

function generateOrderNumber() {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return 'POS-' + y + m + d + '-' + rand;
}

async function searchProducts(req, res) {
  try {
    const { search, storeId } = req.query;
    const store = storeId || req.user?.scope?.storeId;
    if (!store) return res.status(400).json({ error: 'Store required' });

    let query = db('products')
      .join('inventory', function() { 
        this.on('products.id', '=', 'inventory.product_id')
            .andOn('inventory.store_id', '=', db.raw('?', [store])); 
      })
      .where({ 'products.is_active': true })
      .select('products.id', 'products.sku', 'products.name', 'products.selling_price', 'inventory.quantity');

    if (search) {
      query = query.where(function() { 
        this.where('products.name', 'ilike', '%' + search + '%')
            .orWhere('products.sku', 'ilike', '%' + search + '%'); 
      });
    }
    
    const products = await query.limit(20);
    res.json({ products });
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  }
}

async function processSale(req, res) {
  const trx = await db.transaction();
  try {
    const { customerId, storeId, items, paymentMethod, amountTendered, discount } = req.body;
    const store = storeId || req.user?.scope?.storeId;
    const disc = parseFloat(discount) || 0;
    
    if (!store || !items?.length || !paymentMethod) { 
      await trx.rollback(); 
      return res.status(400).json({ error: 'Store, items, and payment method required' }); 
    }

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await trx('products').where({ id: item.productId }).first();
      if (!product) { 
        await trx.rollback(); 
        return res.status(404).json({ error: 'Product not found' }); 
      }

      const inventory = await trx('inventory')
        .where({ product_id: item.productId, store_id: store })
        .first();
      
      if (!inventory || inventory.quantity < item.quantity) { 
        await trx.rollback(); 
        return res.status(400).json({ error: 'Insufficient stock: ' + product.name }); 
      }

      const totalPrice = parseFloat(product.selling_price) * item.quantity;
      subtotal += totalPrice;
      orderItems.push({ 
        product_id: item.productId, 
        product_name: product.name, 
        product_sku: product.sku, 
        quantity: item.quantity, 
        unit_price: product.selling_price, 
        total_price: totalPrice 
      });
    }

    const total = subtotal - disc;
    const orderNumber = generateOrderNumber();
    const tendered = amountTendered ? parseFloat(amountTendered) : total;
    const changeAmount = Math.max(0, tendered - total);

    const [order] = await trx('orders').insert({
      order_number: orderNumber, 
      customer_id: customerId || req.user.sub, 
      store_id: store,
      status: 'completed', 
      subtotal, 
      tax: 0, 
      discount: disc, 
      total,
      payment_status: 'paid',
      payment_method: paymentMethod, 
      delivery_status: 'delivered', 
      created_by: req.user.sub,
    }).returning('*');

    for (const item of orderItems) { 
      await trx('order_items').insert({ ...item, order_id: order.id }); 
    }

    for (const item of items) {
      await trx('inventory')
        .where({ product_id: item.productId, store_id: store })
        .decrement('quantity', item.quantity);
    }

    await trx('payments').insert({ 
      order_id: order.id, 
      amount: total, 
      payment_method: paymentMethod, 
      transaction_id: 'POS-' + orderNumber, 
      status: 'completed', 
      received_by: req.user.sub 
    });
    
    await trx('order_status_history').insert({ 
      order_id: order.id, 
      status: 'completed', 
      note: 'POS sale', 
      changed_by: req.user.sub 
    });
    
    await trx.commit();

    res.status(201).json({
      success: true, 
      message: 'Sale completed', 
      data: {
        order,
        receipt: { 
          orderNumber, subtotal, discount: disc, total, 
          paymentMethod, amountTendered: tendered, 
          changeAmount, items: orderItems 
        }
      }
    });
  } catch (error) { 
    await trx.rollback(); 
    res.status(500).json({ error: error.message }); 
  }
}

async function dailySummary(req, res) {
  try {
    const { storeId, date } = req.query;
    const store = storeId || req.user?.scope?.storeId;
    const targetDate = date || new Date().toISOString().split('T')[0];
    const summary = await db('orders')
      .where({ store_id: store, status: 'completed' })
      .whereRaw('DATE(created_at) = ?', [targetDate])
      .select(
        db.raw('COUNT(*) as total_orders'), 
        db.raw('COALESCE(SUM(total), 0) as total_revenue')
      ).first();
    res.json({ 
      date: targetDate, 
      summary: { 
        totalOrders: parseInt(summary.total_orders), 
        totalRevenue: parseFloat(summary.total_revenue) 
      } 
    });
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  }
}

module.exports = { searchProducts, processSale, dailySummary };