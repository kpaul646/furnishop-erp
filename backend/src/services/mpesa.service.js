const axios = require('axios');
const db = require('../config/database');
const logger = require('../utils/logger');

class MpesaService {
  constructor() {
    this.consumerKey = process.env.MPESA_CONSUMER_KEY || '';
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET || '';
    this.passkey = process.env.MPESA_PASSKEY || '';
    this.shortcode = process.env.MPESA_SHORTCODE || '174379';
    this.callbackUrl = process.env.MPESA_CALLBACK_URL || 'http://localhost:3000/api/v1/webhooks/mpesa/callback';
    this.environment = process.env.MPESA_ENVIRONMENT || 'sandbox';
    this.baseUrl = this.environment === 'production' 
      ? 'https://api.safaricom.co.ke' 
      : 'https://sandbox.safaricom.co.ke';
  }

  /**
   * Get OAuth token from Safaricom
   */
  async getAccessToken() {
    try {
      const auth = Buffer.from(this.consumerKey + ':' + this.consumerSecret).toString('base64');
      const response = await axios.get(this.baseUrl + '/oauth/v1/generate?grant_type=client_credentials', {
        headers: { Authorization: 'Basic ' + auth },
      });
      return response.data.access_token;
    } catch (error) {
      logger.error('M-Pesa auth failed', { error: error.message });
      throw new Error('Failed to authenticate with M-Pesa');
    }
  }

  /**
   * Generate password for STK Push
   */
  generatePassword() {
    const timestamp = this.getTimestamp();
    const password = Buffer.from(this.shortcode + this.passkey + timestamp).toString('base64');
    return { password, timestamp };
  }

  getTimestamp() {
    const date = new Date();
    return date.getFullYear() +
      String(date.getMonth() + 1).padStart(2, '0') +
      String(date.getDate()).padStart(2, '0') +
      String(date.getHours()).padStart(2, '0') +
      String(date.getMinutes()).padStart(2, '0') +
      String(date.getSeconds()).padStart(2, '0');
  }

  /**
   * Send STK Push to customer's phone
   */
  async stkPush(phoneNumber, amount, orderNumber, accountReference) {
    try {
      const token = await this.getAccessToken();
      const { password, timestamp } = this.generatePassword();

      // Format phone number (remove +254, ensure 254 format)
      const phone = phoneNumber.replace(/^\+/, '').replace(/^0/, '254');
      
      const payload = {
        BusinessShortCode: this.shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount),
        PartyA: phone,
        PartyB: this.shortcode,
        PhoneNumber: phone,
        CallBackURL: this.callbackUrl,
        AccountReference: accountReference || orderNumber,
        TransactionDesc: 'FurniShop Order - ' + orderNumber,
      };

      logger.info('Sending STK Push', { phone, amount, orderNumber });

      const response = await axios.post(
        this.baseUrl + '/mpesa/stkpush/v1/processrequest',
        payload,
        { headers: { Authorization: 'Bearer ' + token } }
      );

      // Store STK request for tracking
      await db('mpesa_transactions').insert({
        merchant_request_id: response.data.MerchantRequestID,
        checkout_request_id: response.data.CheckoutRequestID,
        order_number: orderNumber,
        phone_number: phone,
        amount,
        status: 'pending',
        response_data: response.data,
      });

      return {
        success: true,
        merchantRequestId: response.data.MerchantRequestID,
        checkoutRequestId: response.data.CheckoutRequestID,
        message: 'STK Push sent. Please check your phone to complete payment.',
      };
    } catch (error) {
      logger.error('STK Push failed', { error: error.message, response: error.response?.data });
      return {
        success: false,
        error: error.response?.data?.errorMessage || 'Payment initiation failed. Please try again.',
      };
    }
  }

  /**
   * Query STK Push status
   */
  async queryStatus(checkoutRequestId) {
    try {
      const token = await this.getAccessToken();
      const { password, timestamp } = this.generatePassword();

      const response = await axios.post(
        this.baseUrl + '/mpesa/stkpushquery/v1/query',
        {
          BusinessShortCode: this.shortcode,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutRequestId,
        },
        { headers: { Authorization: 'Bearer ' + token } }
      );

      return response.data;
    } catch (error) {
      logger.error('STK Query failed', { error: error.message });
      return null;
    }
  }

  /**
   * Process M-Pesa callback (webhook)
   */
  async processCallback(data) {
    try {
      const callback = data.Body?.stkCallback;
      if (!callback) return { success: false, error: 'Invalid callback data' };

      const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = callback;

      // Update transaction record
      const transaction = await db('mpesa_transactions')
        .where({ checkout_request_id: CheckoutRequestID })
        .first();

      if (!transaction) {
        logger.warn('Unknown M-Pesa transaction', { checkoutRequestId: CheckoutRequestID });
        return { success: false, error: 'Transaction not found' };
      }

      if (ResultCode === 0) {
        // Payment successful
        const metadata = {};
        if (CallbackMetadata?.Item) {
          CallbackMetadata.Item.forEach(item => {
            metadata[item.Name] = item.Value;
          });
        }

        const mpesaReceipt = metadata.MpesaReceiptNumber || 'MPESA-' + Date.now();
        const amount = metadata.Amount || transaction.amount;
        const phoneNumber = metadata.PhoneNumber || transaction.phone_number;

        await db('mpesa_transactions')
          .where({ id: transaction.id })
          .update({
            status: 'completed',
            result_code: ResultCode,
            result_desc: ResultDesc,
            mpesa_receipt: mpesaReceipt,
            callback_data: data,
            completed_at: new Date(),
          });

        // Update the order payment status
        const order = await db('orders')
          .where({ order_number: transaction.order_number })
          .first();

        if (order) {
          await db('payments').insert({
            order_id: order.id,
            amount: amount,
            payment_method: 'mpesa',
            transaction_id: mpesaReceipt,
            status: 'completed',
            currency: 'KES',
            received_by: order.customer_id,
          });

          await db('orders')
            .where({ id: order.id })
            .update({
              payment_status: 'paid',
              updated_at: new Date(),
            });

          logger.info('M-Pesa payment completed', { 
            orderNumber: transaction.order_number, 
            receipt: mpesaReceipt, 
            amount 
          });
        }

        return { success: true, receipt: mpesaReceipt, amount };
      } else {
        // Payment failed
        await db('mpesa_transactions')
          .where({ id: transaction.id })
          .update({
            status: 'failed',
            result_code: ResultCode,
            result_desc: ResultDesc,
            callback_data: data,
          });

        logger.warn('M-Pesa payment failed', { 
          orderNumber: transaction.order_number, 
          resultCode: ResultCode, 
          resultDesc: ResultDesc 
        });

        return { success: false, error: ResultDesc };
      }
    } catch (error) {
      logger.error('Callback processing failed', { error: error.message });
      return { success: false, error: 'Callback processing failed' };
    }
  }
}

module.exports = new MpesaService();
