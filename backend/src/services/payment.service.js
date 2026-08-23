const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const paypal = require('paypal-rest-sdk');
const logger = require('../utils/logger');

// Configure PayPal
paypal.configure({
  mode: process.env.PAYPAL_MODE || 'sandbox',
  client_id: process.env.PAYPAL_CLIENT_ID || 'sandbox_client_id',
  client_secret: process.env.PAYPAL_CLIENT_SECRET || 'sandbox_client_secret',
});

class PaymentService {
  /**
   * Process payment based on method
   */
  async processPayment(method, data) {
    switch (method) {
      case 'mpesa': return this.processMpesa(data);
      case 'card': return this.processStripe(data);
      case 'paypal': return this.processPayPal(data);
      case 'cash': return { success: true, message: 'Cash payment recorded' };
      case 'bank_transfer': return { success: true, message: 'Bank transfer recorded' };
      default: return { success: false, error: 'Invalid payment method' };
    }
  }

  /**
   * M-Pesa STK Push
   */
  async processMpesa(data) {
    try {
      const mpesaService = require('./mpesa.service');
      const result = await mpesaService.stkPush(data.phone, data.amount, data.orderNumber, data.reference);
      return result;
    } catch (error) {
      logger.error('M-Pesa payment failed', { error: error.message });
      return { success: false, error: error.message };
    }
  }

  /**
   * Stripe Card Payment
   */
  async processStripe(data) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(data.amount * 100), // Convert to cents
        currency: data.currency || 'kes',
        payment_method_types: ['card'],
        description: 'FurniShop Order: ' + data.orderNumber,
        metadata: { orderNumber: data.orderNumber },
      });

      return {
        success: true,
        clientSecret: paymentIntent.client_secret,
        paymentId: paymentIntent.id,
        message: 'Card payment initiated',
      };
    } catch (error) {
      logger.error('Stripe payment failed', { error: error.message });
      return { success: false, error: error.message };
    }
  }

  /**
   * PayPal Payment
   */
  async processPayPal(data) {
    try {
      const createPayment = {
        intent: 'sale',
        payer: { payment_method: 'paypal' },
        redirect_urls: {
          return_url: process.env.FRONTEND_URL + '/shop/payment/success',
          cancel_url: process.env.FRONTEND_URL + '/shop/payment/cancel',
        },
        transactions: [{
          amount: { total: data.amount.toFixed(2), currency: data.currency || 'USD' },
          description: 'FurniShop Order: ' + data.orderNumber,
        }],
      };

      return new Promise((resolve, reject) => {
        paypal.payment.create(createPayment, (error, payment) => {
          if (error) {
            logger.error('PayPal payment failed', { error: error.message });
            resolve({ success: false, error: error.message });
          } else {
            const approvalUrl = payment.links.find(link => link.rel === 'approval_url');
            resolve({
              success: true,
              paymentId: payment.id,
              approvalUrl: approvalUrl?.href,
              message: 'PayPal payment initiated',
            });
          }
        });
      });
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new PaymentService();
