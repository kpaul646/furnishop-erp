const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER || '',
        pass: process.env.EMAIL_PASS || '',
      },
    });
  }

  async sendOrderConfirmation(email, order) {
    try {
      await this.transporter.sendMail({
        from: '"FurniShop" <' + (process.env.EMAIL_USER || 'orders@furnishop.co.ke') + '>',
        to: email,
        subject: 'Order Confirmed — ' + order.order_number,
        html: '<div style="font-family:Arial;max-width:600px;margin:auto;padding:20px;">' +
          '<div style="background:#b45309;color:white;padding:20px;border-radius:10px 10px 0 0;text-align:center;">' +
          '<h1 style="margin:0;">FurniShop</h1><p style="margin:5px 0 0;">Order Confirmation</p></div>' +
          '<div style="border:1px solid #ddd;padding:20px;border-radius:0 0 10px 10px;">' +
          '<h2>Thank you for your order!</h2>' +
          '<p><strong>Order Number:</strong> ' + order.order_number + '</p>' +
          '<p><strong>Total:</strong> KES ' + parseFloat(order.total).toLocaleString() + '</p>' +
          '<p><strong>Payment:</strong> ' + (order.payment_method || 'N/A') + '</p>' +
          '<p><strong>Status:</strong> ' + order.status + '</p>' +
          '<br><p>We will notify you when your order is dispatched.</p>' +
          '<p style="color:#666;font-size:12px;">FurniShop — Quality Furniture</p></div></div>',
      });
      logger.info('Order confirmation email sent', { email, orderNumber: order.order_number });
    } catch (error) {
      logger.error('Email send failed', { error: error.message });
    }
  }

  async sendStatusUpdate(email, order, newStatus) {
    const statusMessages = {
      confirmed: 'Your order has been confirmed and is being prepared.',
      processing: 'We are processing your order.',
      dispatched: 'Your order is on the way! Delivery within 24-48 hours.',
      delivered: 'Your order has been delivered. Thank you for shopping with us!',
    };

    try {
      await this.transporter.sendMail({
        from: '"FurniShop" <' + (process.env.EMAIL_USER || 'orders@furnishop.co.ke') + '>',
        to: email,
        subject: 'Order Update — ' + order.order_number,
        html: '<div style="font-family:Arial;max-width:600px;margin:auto;padding:20px;">' +
          '<div style="background:#b45309;color:white;padding:20px;border-radius:10px 10px 0 0;text-align:center;">' +
          '<h1 style="margin:0;">FurniShop</h1><p style="margin:5px 0 0;">Order Update</p></div>' +
          '<div style="border:1px solid #ddd;padding:20px;border-radius:0 0 10px 10px;">' +
          '<h2>Status: ' + newStatus.toUpperCase() + '</h2>' +
          '<p>' + (statusMessages[newStatus] || 'Your order status has been updated.') + '</p>' +
          '<p><strong>Order Number:</strong> ' + order.order_number + '</p>' +
          '<p><strong>Total:</strong> KES ' + parseFloat(order.total).toLocaleString() + '</p>' +
          '<br><p style="color:#666;font-size:12px;">FurniShop — Quality Furniture</p></div></div>',
      });
    } catch (error) {
      logger.error('Status email failed', { error: error.message });
    }
  }
}

module.exports = new EmailService();
