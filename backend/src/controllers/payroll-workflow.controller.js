const db = require('../config/database');

// Standalone audit log function
async function logAudit(userId, eventType, resourceType, resourceId) {
  try {
    await db('audit_logs').insert({
      actor_id: userId,
      event_type: eventType,
      event_status: 'success',
      resource_type: resourceType,
      resource_id: resourceId,
      created_at: new Date(),
    });
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
}

const PayrollWorkflowController = {
  async approveEmployee(req, res) {
    try {
      const { employeeId } = req.params;
      const userId = req.user.sub;
      
      const employee = await db('employees').where({ id: employeeId }).first();
      if (!employee) {
        return res.status(404).json({ success: false, error: 'Employee not found' });
      }
      
      await db('employees').where({ id: employeeId }).update({
        status: 'active',
        approved_by: userId,
        approved_at: new Date(),
      });
      
      await logAudit(userId, 'APPROVE_EMPLOYEE', 'employee', employeeId);
      
      res.json({ success: true, message: 'Employee approved successfully' });
    } catch (error) {
      console.error('Approve employee error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async verifyEmployee(req, res) {
    try {
      const { employeeId } = req.params;
      const userId = req.user.sub;
      
      const employee = await db('employees').where({ id: employeeId }).first();
      if (!employee) {
        return res.status(404).json({ success: false, error: 'Employee not found' });
      }
      
      await db('employees').where({ id: employeeId }).update({
        verified_by: userId,
        verified_at: new Date(),
      });
      
      await logAudit(userId, 'VERIFY_EMPLOYEE', 'employee', employeeId);
      
      res.json({ success: true, message: 'Employee verified successfully' });
    } catch (error) {
      console.error('Verify employee error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async suspendEmployee(req, res) {
    try {
      const { employeeId } = req.params;
      const userId = req.user.sub;
      
      await db('employees').where({ id: employeeId }).update({
        status: 'suspended',
      });
      
      await logAudit(userId, 'SUSPEND_EMPLOYEE', 'employee', employeeId);
      
      res.json({ success: true, message: 'Employee suspended' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async preparePayroll(req, res) {
    try {
      const userId = req.user.sub;
      const { period, paymentDate } = req.body;
      
      const employees = await db('employees').where({ status: 'active' });
      
      if (employees.length === 0) {
        return res.status(400).json({ success: false, error: 'No active employees found. Approve and verify employees first.' });
      }
      
      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;
      
      const [run] = await db('payroll_runs').insert({
        payroll_number: 'PAY' + Date.now().toString().slice(-10),
        period,
        payment_date: paymentDate,
        status: 'draft',
        prepared_by: userId,
        prepared_at: new Date(),
      }).returning('*');
      
      for (const emp of employees) {
        const basic = parseFloat(emp.basic_salary || 0);
        const nssf = Math.min(basic * 0.06, 2160);
        
        let nhif = 0;
        if (basic <= 5999) nhif = 150;
        else if (basic <= 7999) nhif = 300;
        else if (basic <= 11999) nhif = 400;
        else if (basic <= 14999) nhif = 500;
        else if (basic <= 19999) nhif = 600;
        else if (basic <= 24999) nhif = 750;
        else if (basic <= 29999) nhif = 850;
        else if (basic <= 34999) nhif = 900;
        else if (basic <= 39999) nhif = 950;
        else if (basic <= 44999) nhif = 1000;
        else if (basic <= 49999) nhif = 1100;
        else if (basic <= 59999) nhif = 1200;
        else if (basic <= 69999) nhif = 1300;
        else if (basic <= 79999) nhif = 1400;
        else if (basic <= 89999) nhif = 1500;
        else if (basic <= 99999) nhif = 1600;
        else nhif = 1700;
        
        const taxablePay = basic - nssf;
        let paye = 0;
        if (taxablePay <= 24000) paye = taxablePay * 0.10;
        else if (taxablePay <= 32333) paye = 2400 + (taxablePay - 24000) * 0.25;
        else paye = 4483.25 + (taxablePay - 32333) * 0.30;
        paye = Math.max(0, Math.round(paye));
        
        const totalDeduction = nssf + nhif + paye;
        const net = basic - totalDeduction;
        
        const [item] = await db('payroll_items').insert({
          payroll_run_id: run.id,
          employee_id: emp.id,
          basic_pay: basic,
          paye,
          nhif,
          nssf,
          net_pay: net,
        }).returning('*');
        
        await db('payslips').insert({
          payroll_item_id: item.id,
          payslip_number: 'PS' + Date.now().toString().slice(-10),
          issue_date: paymentDate,
          details: { basic, paye, nhif, nssf, net },
        });
        
        totalGross += basic;
        totalDeductions += totalDeduction;
        totalNet += net;
      }
      
      await db('payroll_runs').where({ id: run.id }).update({
        total_gross: totalGross,
        total_deductions: totalDeductions,
        total_net: totalNet,
        status: 'pending_review',
      });
      
      await logAudit(userId, 'PREPARE_PAYROLL', 'payroll_run', run.id);
      
      res.status(201).json({ 
        success: true, 
        message: 'Payroll prepared for review',
        data: { runId: run.id, employeeCount: employees.length, totalNet }
      });
    } catch (error) {
      console.error('Prepare payroll error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async reviewPayroll(req, res) {
    try {
      const { runId } = req.params;
      const { notes } = req.body;
      const userId = req.user.sub;
      
      const run = await db('payroll_runs').where({ id: runId }).first();
      if (!run) {
        return res.status(404).json({ success: false, error: 'Payroll run not found' });
      }
      
      await db('payroll_runs').where({ id: runId }).update({
        status: 'pending_approval',
        reviewed_by: userId,
        reviewed_at: new Date(),
        approval_notes: notes,
      });
      
      await logAudit(userId, 'REVIEW_PAYROLL', 'payroll_run', runId);
      
      res.json({ success: true, message: 'Payroll reviewed and submitted for approval' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async approvePayroll(req, res) {
    try {
      const { runId } = req.params;
      const userId = req.user.sub;
      
      const run = await db('payroll_runs').where({ id: runId }).first();
      if (!run) {
        return res.status(404).json({ success: false, error: 'Payroll run not found' });
      }
      
      await db('payroll_runs').where({ id: runId }).update({
        status: 'approved',
        approved_by: userId,
        approved_at: new Date(),
      });
      
      await logAudit(userId, 'APPROVE_PAYROLL', 'payroll_run', runId);
      
      res.json({ success: true, message: 'Payroll approved for payment' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async processPayment(req, res) {
    try {
      const { runId } = req.params;
      const { paymentReference } = req.body;
      const userId = req.user.sub;
      
      const run = await db('payroll_runs').where({ id: runId }).first();
      if (!run) {
        return res.status(404).json({ success: false, error: 'Payroll run not found' });
      }
      
      await db('payroll_runs').where({ id: runId }).update({
        status: 'paid',
        paid_by: userId,
        paid_at: new Date(),
        payment_reference: paymentReference,
      });
      
      await logAudit(userId, 'PROCESS_PAYROLL_PAYMENT', 'payroll_run', runId);
      
      res.json({ success: true, message: 'Payment processed successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getPayrollWorkflowStatus(req, res) {
    try {
      const { runId } = req.params;
      const run = await db('payroll_runs').where({ id: runId }).first();
      
      if (!run) {
        return res.status(404).json({ success: false, error: 'Payroll run not found' });
      }
      
      const items = await db('payroll_items')
        .join('employees', 'payroll_items.employee_id', 'employees.id')
        .where({ 'payroll_items.payroll_run_id': runId })
        .select('employees.first_name', 'employees.last_name', 'employees.employee_number', 'payroll_items.*');
      
      res.json({ success: true, data: { run, items } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  },

  async getGhostWorkerCheck(req, res) {
    try {
      const duplicateIds = await db('employees')
        .select('national_id')
        .whereNotNull('national_id')
        .groupBy('national_id')
        .havingRaw('COUNT(*) > 1');
      
      const duplicateBanks = await db('employees')
        .select('bank_account')
        .whereNotNull('bank_account')
        .groupBy('bank_account')
        .havingRaw('COUNT(*) > 1');
      
      const unverifiedResult = await db('employees')
        .whereNull('verified_at')
        .where({ status: 'active' })
        .count('id as count')
        .first();
      
      const noBankResult = await db('employees')
        .whereNull('bank_account')
        .where({ status: 'active' })
        .count('id as count')
        .first();
      
      res.json({
        success: true,
        data: {
          duplicateNationalIds: duplicateIds,
          duplicateBankAccounts: duplicateBanks,
          unverifiedActiveEmployees: parseInt(unverifiedResult?.count || 0),
          activeEmployeesWithoutBankDetails: parseInt(noBankResult?.count || 0),
        }
      });
    } catch (error) {
      console.error('Ghost worker check error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
};

module.exports = PayrollWorkflowController;


