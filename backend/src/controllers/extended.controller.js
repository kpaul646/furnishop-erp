const db = require('../config/database');

class ExtendedController {
  // Generic list method
  async list(table, req, res) {
    try {
      let query = db(table);
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const records = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { [table]: records } });
    } catch (error) {
      console.error('List ' + table + ' error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Generic create method
  async create(table, req, res) {
    try {
      const data = { ...req.body };
      if (req.organizationId) {
        data.organization_id = req.organizationId;
      }
      if (req.user) {
        data.created_by = req.user.sub;
      }
      const [record] = await db(table).insert(data).returning('*');
      res.status(201).json({ success: true, data: { [table.slice(0, -1)]: record } });
    } catch (error) {
      console.error('Create ' + table + ' error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Accounts Payable (Suppliers)
  async getAccountsPayable(req, res) {
    await this.list('suppliers', req, res);
  }

  async createAccountPayable(req, res) {
    await this.create('suppliers', req, res);
  }

  // Accounts Receivable (Customers with balances)
  async getAccountsReceivable(req, res) {
    try {
      const customers = await db('users')
        .where({ role: 'customer' })
        .select('id', 'email', 'first_name', 'last_name', 'phone', 'created_at');
      res.json({ success: true, data: { customers } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Cash Management
  async getCashManagement(req, res) {
    await this.list('bank_reconciliations', req, res);
  }

  async createCashManagement(req, res) {
    await this.create('bank_reconciliations', req, res);
  }

  // Tax Management
  async getTaxManagement(req, res) {
    try {
      const taxRecords = await db('invoices')
        .select('id', 'invoice_number', 'total', 'vat_amount', 'created_at');
      res.json({ success: true, data: { taxRecords } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Price Lists
  async getPriceLists(req, res) {
    await this.list('price_lists', req, res);
  }

  async createPriceList(req, res) {
    await this.create('price_lists', req, res);
  }

  // Campaigns
  async getCampaigns(req, res) {
    await this.list('campaigns', req, res);
  }

  async createCampaign(req, res) {
    await this.create('campaigns', req, res);
  }

  // Commissions
  async getCommissions(req, res) {
    await this.list('commissions', req, res);
  }

  async createCommission(req, res) {
    await this.create('commissions', req, res);
  }

  // Positions
  async getPositions(req, res) {
    await this.list('positions', req, res);
  }

  async createPosition(req, res) {
    await this.create('positions', req, res);
  }

  // Leave Requests
  async getLeaveRequests(req, res) {
    try {
      let query = db('leave_requests')
        .join('employees', 'leave_requests.employee_id', 'employees.id')
        .leftJoin('leave_types', 'leave_requests.leave_type_id', 'leave_types.id');
      if (req.organizationId) {
        query = query.where({ 'employees.organization_id': req.organizationId });
      }
      const requests = await query.select('leave_requests.*', 'employees.first_name', 'employees.last_name', 'leave_types.name as leave_type');
      res.json({ success: true, data: { requests } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createLeaveRequest(req, res) {
    await this.create('leave_requests', req, res);
  }

  // Payslips
  async getPayslips(req, res) {
    try {
      const payslips = await db('payslips')
        .join('payroll_items', 'payslips.payroll_item_id', 'payroll_items.id')
        .join('employees', 'payroll_items.employee_id', 'employees.id')
        .select('payslips.*', 'employees.first_name', 'employees.last_name', 'employees.employee_number', 'payroll_items.basic_pay', 'payroll_items.net_pay');
      res.json({ success: true, data: { payslips } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Cases
  async getCases(req, res) {
    await this.list('cases', req, res);
  }

  async createCase(req, res) {
    await this.create('cases', req, res);
  }

  // Knowledge Base
  async getKnowledgeBase(req, res) {
    await this.list('knowledge_articles', req, res);
  }

  async createKnowledgeArticle(req, res) {
    await this.create('knowledge_articles', req, res);
  }

  // Warranty Claims
  async getWarrantyClaims(req, res) {
    try {
      const claims = await db('orders')
        .whereNotNull('warranty_expiry')
        .select('id', 'order_number', 'status', 'total', 'warranty_expiry', 'created_at');
      res.json({ success: true, data: { claims } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // BOM
  async getBOMs(req, res) {
    await this.list('boms', req, res);
  }

  async createBOM(req, res) {
    await this.create('boms', req, res);
  }

  // Production Orders
  async getProductionOrders(req, res) {
    await this.list('production_orders', req, res);
  }

  async createProductionOrder(req, res) {
    await this.create('production_orders', req, res);
  }

  // Work Centers
  async getWorkCenters(req, res) {
    try {
      const stores = await db('stores').select('*');
      res.json({ success: true, data: { workCenters: stores } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // Work Orders (Field Service)
  async getWorkOrders(req, res) {
    await this.list('work_orders', req, res);
  }

  async createWorkOrder(req, res) {
    await this.create('work_orders', req, res);
  }

  // Projects
  async getProjects(req, res) {
    await this.list('projects', req, res);
  }

  async createProject(req, res) {
    await this.create('projects', req, res);
  }

  // Project Tasks
  async getProjectTasks(req, res) {
    await this.list('project_tasks', req, res);
  }

  async createProjectTask(req, res) {
    await this.create('project_tasks', req, res);
  }

  // Timesheets
  async getTimesheets(req, res) {
    await this.list('timesheets', req, res);
  }

  async createTimesheet(req, res) {
    await this.create('timesheets', req, res);
  }

  // Scheduled Reports
  async getScheduledReports(req, res) {
    await this.list('saved_reports', req, res);
  }

  async createScheduledReport(req, res) {
    await this.create('saved_reports', req, res);
  }
}

module.exports = new ExtendedController();
