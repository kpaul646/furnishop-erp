const db = require('../config/database');
const encryption = require('../utils/encryption');
const logger = require('../utils/logger');

class InvoiceService {
  async getTaxRate(countryCode = 'KE') {
    const country = await db('countries').where({ code: countryCode }).first();
    if (!country) return { rate: 16, name: 'VAT', country: 'Kenya' };
    const taxRate = await db('tax_rates').where({ country_id: country.id, is_active: true, category: 'standard' }).first();
    return { rate: parseFloat(taxRate?.rate || 16), name: taxRate?.name || 'VAT', country: country.name };
  }

  // Generate receipt serial number: RCP-YYYYMMDD-XXXX
  async generateReceiptNumber() {
    const date = new Date();
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const prefix = 'RCP-' + y + m + d;
    
    const lastReceipt = await db('invoices')
      .where('invoice_number', 'like', prefix + '%')
      .orderBy('invoice_number', 'desc')
      .first();
    
    let seq = 1;
    if (lastReceipt) {
      const lastSeq = parseInt(lastReceipt.invoice_number.split('-')[2] || '0');
      seq = lastSeq + 1;
    }
    
    return prefix + '-' + String(seq).padStart(4, '0');
  }

  // Generate quotation serial number: QTN-YYYYMMDD-XXXX
  async generateQuotationNumber() {
    const date = new Date();
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const prefix = 'QTN-' + y + m + d;
    
    const lastQuotation = await db('invoices')
      .where('invoice_number', 'like', prefix + '%')
      .orderBy('invoice_number', 'desc')
      .first();
    
    let seq = 1;
    if (lastQuotation) {
      const lastSeq = parseInt(lastQuotation.invoice_number.split('-')[2] || '0');
      seq = lastSeq + 1;
    }
    
    return prefix + '-' + String(seq).padStart(4, '0');
  }

  async getFullReceipt(orderId) {
    const order = await db('orders')
      .join('users', 'orders.customer_id', 'users.id')
      .join('stores', 'orders.store_id', 'stores.id')
      .leftJoin('users as staff', 'orders.created_by', 'staff.id')
      .leftJoin('users as delivery_person', 'orders.delivery_person_id', 'delivery_person.id')
      .where('orders.id', orderId)
      .select(
        'orders.*',
        'users.email as customer_email',
        'users.id as customer_id',
        'stores.name as store_name',
        'stores.code as store_code',
        'stores.region as store_region',
        'stores.phone_encrypted as store_phone',
        'staff.email as staff_email',
        'delivery_person.email as delivery_email'
      )
      .first();

    if (!order) return null;

    const items = await db('order_items').where({ order_id: orderId });
    const payments = await db('payments').where({ order_id: orderId }).orderBy('created_at', 'desc');
    const history = await db('order_status_history').where({ order_id: orderId }).orderBy('created_at', 'asc');

    const store = await db('stores').where({ id: order.store_id }).first();
    let countryCode = 'KE';
    if (store?.country_id) {
      const country = await db('countries').where({ id: store.country_id }).first();
      if (country) countryCode = country.code;
    }

    const taxInfo = await this.getTaxRate(countryCode);
    const subtotal = parseFloat(order.subtotal || 0);
    const discount = parseFloat(order.discount || 0);
    const taxRate = taxInfo.rate / 100;
    const taxAmount = (subtotal - discount) * taxRate;
    const total = subtotal - discount + taxAmount;

    // Get or create invoice with proper serial number
    let invoice = await db('invoices').where({ order_id: orderId }).first();
    if (!invoice) {
      // Generate receipt number for paid orders, quotation number for unpaid
      const isPaid = order.payment_status === 'paid';
      const invoiceNumber = isPaid ? await this.generateReceiptNumber() : await this.generateQuotationNumber();
      
      [invoice] = await db('invoices').insert({
        invoice_number: invoiceNumber,
        order_id: orderId,
        customer_id: order.customer_id,
        subtotal,
        tax: taxAmount,
        discount,
        total,
        currency: order.currency || 'KES',
        status: isPaid ? 'paid' : 'issued',
        paid_at: isPaid ? new Date() : null,
      }).returning('*');
    }

    // Delivery info
    let deliveryInfo = null;
    if (order.delivery_status === 'delivered' || order.status === 'delivered') {
      const deliveredStatus = history.find((h) => h.status === 'delivered');
      deliveryInfo = {
        status: 'Delivered',
        time: deliveredStatus?.created_at || order.updated_at,
        person: order.delivery_email || 'Not assigned',
      };
    } else if (order.delivery_status === 'dispatched') {
      deliveryInfo = {
        status: 'In Transit',
        time: history.find((h) => h.status === 'dispatched')?.created_at || null,
        person: order.delivery_email || 'Not assigned',
      };
    }

    return {
      invoice,
      order: {
        order_number: order.order_number,
        status: order.status,
        payment_status: order.payment_status,
        payment_method: order.payment_method,
        created_at: order.created_at,
        currency: order.currency || 'KES',
      },
      items, payments, history, taxInfo,
      subtotal, discount, taxAmount, total,
      store: { name: order.store_name, code: order.store_code, region: order.store_region, phone: order.store_phone },
      customer: { email: order.customer_email },
      staff: { email: order.staff_email || 'System' },
      delivery: deliveryInfo,
    };
  }
}

module.exports = new InvoiceService();





