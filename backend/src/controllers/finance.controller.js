const db = require('../config/database');

class FinanceController {
  // Chart of Accounts
  async getAccounts(req, res) {
    try {
      console.log('Finance getAccounts - orgId:', req.organizationId);
      let query = db('chart_of_accounts');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const accounts = await query.orderBy('code');
      res.json({ success: true, data: { accounts } });
    } catch (error) {
      console.error('Finance getAccounts error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createAccount(req, res) {
    try {
      const { code, name, type, category } = req.body;
      const accountData = { code, name, type, category };
      if (req.organizationId) {
        accountData.organization_id = req.organizationId;
      }
      const [account] = await db('chart_of_accounts').insert(accountData).returning('*');
      res.status(201).json({ success: true, data: { account } });
    } catch (error) {
      console.error('Finance createAccount error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Journal Entries
  async getJournalEntries(req, res) {
    try {
      let query = db('journal_entries');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const entries = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { entries } });
    } catch (error) {
      console.error('Finance getJournalEntries error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createJournalEntry(req, res) {
    const trx = await db.transaction();
    try {
      const { entryNumber, entryDate, description, lines } = req.body;
      const entryData = { entry_number: entryNumber, entry_date: entryDate, description, created_by: req.user.sub };
      if (req.organizationId) {
        entryData.organization_id = req.organizationId;
      }
      const [entry] = await trx('journal_entries').insert(entryData).returning('*');
      for (const line of lines) {
        await trx('journal_entry_lines').insert({ 
          journal_entry_id: entry.id, 
          account_id: line.accountId, 
          debit: line.debit || 0, 
          credit: line.credit || 0, 
          description: line.description 
        });
      }
      await trx.commit();
      res.status(201).json({ success: true, data: { entry } });
    } catch (error) {
      await trx.rollback();
      console.error('Finance createJournalEntry error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Fixed Assets
  async getAssets(req, res) {
    try {
      let query = db('fixed_assets');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const assets = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { assets } });
    } catch (error) {
      console.error('Finance getAssets error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createAsset(req, res) {
    try {
      const { assetNumber, name, cost, purchaseDate, usefulLifeYears, salvageValue } = req.body;
      const assetData = { 
        asset_number: assetNumber, 
        name, 
        cost, 
        purchase_date: purchaseDate, 
        useful_life_years: usefulLifeYears || 5, 
        salvage_value: salvageValue || 0 
      };
      if (req.organizationId) {
        assetData.organization_id = req.organizationId;
      }
      const [asset] = await db('fixed_assets').insert(assetData).returning('*');
      res.status(201).json({ success: true, data: { asset } });
    } catch (error) {
      console.error('Finance createAsset error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Budgets
  async getBudgets(req, res) {
    try {
      let query = db('budgets');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const budgets = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { budgets } });
    } catch (error) {
      console.error('Finance getBudgets error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createBudget(req, res) {
    try {
      const { name, period, amount, startDate, endDate } = req.body;
      const budgetData = { name, period, amount, start_date: startDate, end_date: endDate };
      if (req.organizationId) {
        budgetData.organization_id = req.organizationId;
      }
      const [budget] = await db('budgets').insert(budgetData).returning('*');
      res.status(201).json({ success: true, data: { budget } });
    } catch (error) {
      console.error('Finance createBudget error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Trial Balance
  async getTrialBalance(req, res) {
    try {
      let query = db('chart_of_accounts');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const accounts = await query;
      const trialBalance = [];
      for (const account of accounts) {
        const lines = await db('journal_entry_lines').where({ account_id: account.id });
        const debit = lines.reduce((sum, l) => sum + parseFloat(l.debit || 0), 0);
        const credit = lines.reduce((sum, l) => sum + parseFloat(l.credit || 0), 0);
        const balance = debit - credit;
        trialBalance.push({ account_code: account.code, account_name: account.name, debit, credit, balance });
      }
      res.json({ success: true, data: { trialBalance } });
    } catch (error) {
      console.error('Finance getTrialBalance error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new FinanceController();
