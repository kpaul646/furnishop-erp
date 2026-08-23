const db = require('../config/database');
const inventoryService = require('../services/inventory.service');
const auditService = require('../services/audit.service');
const logger = require('../utils/logger');

function generateTransferNumber() {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return 'TRF-' + y + m + d + '-' + rand;
}

async function createTransfer(req, res) {
  try {
    const { fromStoreId, toStoreId, items, notes } = req.body;
    if (!fromStoreId || !toStoreId || !items?.length) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'From store, to store, and items required' } });
    }
    if (fromStoreId === toStoreId) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Cannot transfer to same store' } });
    }

    const transferNumber = generateTransferNumber();
    const [transfer] = await db('stock_transfers').insert({
      transfer_number: transferNumber,
      from_store_id: fromStoreId,
      to_store_id: toStoreId,
      status: 'pending',
      notes: notes || null,
      requested_by: req.user.sub,
    }).returning('*');

    for (const item of items) {
      await db('stock_transfer_items').insert({
        transfer_id: transfer.id,
        product_id: item.productId,
        quantity: item.quantity,
      });
    }

    await auditService.log({
      actorId: req.user.sub,
      eventType: 'transfer.created',
      eventStatus: 'success',
      resourceType: 'stock_transfer',
      resourceId: transfer.id,
      changes: { transferNumber, fromStoreId, toStoreId, items: items.length },
      req,
    });

    res.status(201).json({ success: true, message: 'Transfer created', data: { transfer } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create transfer' } });
  }
}

async function approveTransfer(req, res) {
  try {
    const transfer = await db('stock_transfers').where({ id: req.params.id }).first();
    if (!transfer) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Transfer not found' } });
    if (transfer.status !== 'pending') {
      return res.status(400).json({ success: false, error: { code: 'INVALID_STATE', message: 'Only pending transfers can be approved' } });
    }

    const items = await db('stock_transfer_items').where({ transfer_id: transfer.id });

    // Deduct from source store
    for (const item of items) {
      const result = await inventoryService.deductStock(item.product_id, transfer.from_store_id, item.quantity);
      if (!result.success) {
        return res.status(400).json({ success: false, error: { code: 'INSUFFICIENT_STOCK', message: 'Insufficient stock for product: ' + item.product_id } });
      }
    }

    await db('stock_transfers').where({ id: transfer.id }).update({
      status: 'approved',
      approved_by: req.user.sub,
      approved_at: new Date(),
      updated_at: new Date(),
    });

    res.json({ success: true, message: 'Transfer approved' });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to approve transfer' } });
  }
}

async function completeTransfer(req, res) {
  try {
    const transfer = await db('stock_transfers').where({ id: req.params.id }).first();
    if (!transfer) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Transfer not found' } });
    if (transfer.status !== 'approved') {
      return res.status(400).json({ success: false, error: { code: 'INVALID_STATE', message: 'Only approved transfers can be completed' } });
    }

    const items = await db('stock_transfer_items').where({ transfer_id: transfer.id });

    // Add to destination store
    for (const item of items) {
      await inventoryService.addStock(item.product_id, transfer.to_store_id, item.quantity);
    }

    await db('stock_transfers').where({ id: transfer.id }).update({
      status: 'received',
      completed_at: new Date(),
      updated_at: new Date(),
    });

    res.json({ success: true, message: 'Transfer completed' });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to complete transfer' } });
  }
}

async function listTransfers(req, res) {
  try {
    const { status, storeId, page = 1, limit = 20 } = req.query;
    let query = db('stock_transfers')
      .join('stores as from_store', 'stock_transfers.from_store_id', 'from_store.id')
      .join('stores as to_store', 'stock_transfers.to_store_id', 'to_store.id')
      .select('stock_transfers.*', 'from_store.name as from_store_name', 'to_store.name as to_store_name');

    if (status) query = query.where('stock_transfers.status', status);
    if (storeId) query = query.where(function() {
      this.where('stock_transfers.from_store_id', storeId).orWhere('stock_transfers.to_store_id', storeId);
    });

    const offset = (page - 1) * limit;
    const transfers = await query.limit(limit).offset(offset).orderBy('stock_transfers.created_at', 'desc');
    const total = await db('stock_transfers').count('id as count').first();

    res.json({ success: true, data: { transfers }, total: parseInt(total.count), page, limit });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to list transfers' } });
  }
}

module.exports = { createTransfer, approveTransfer, completeTransfer, listTransfers };
