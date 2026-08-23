const db = require('../config/database');

class HRController {
  async getEmployees(req, res) {
    try {
      let query = db('employees')
        .leftJoin('departments', 'employees.department_id', 'departments.id')
        .leftJoin('positions', 'employees.position_id', 'positions.id');
      
      if (req.organizationId) {
        query = query.where({ 'employees.organization_id': req.organizationId });
      }
      
      const employees = await query.select('employees.*', 'departments.name as department_name', 'positions.title as position_title');
      res.json({ success: true, data: { employees } });
    } catch (error) {
      console.error('HR getEmployees error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createEmployee(req, res) {
    try {
      const { employeeNumber, firstName, lastName, nationalId, hireDate, basicSalary, departmentId, positionId } = req.body;
      const employeeData = { 
        employee_number: employeeNumber || 'EMP-' + Date.now(), 
        first_name: firstName, 
        last_name: lastName, 
        national_id: nationalId, 
        hire_date: hireDate, 
        basic_salary: basicSalary, 
        department_id: departmentId, 
        position_id: positionId 
      };
      if (req.organizationId) {
        employeeData.organization_id = req.organizationId;
      }
      const [employee] = await db('employees').insert(employeeData).returning('*');
      res.status(201).json({ success: true, data: { employee } });
    } catch (error) {
      console.error('HR createEmployee error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getAttendance(req, res) {
    try {
      let query = db('attendance_records')
        .join('employees', 'attendance_records.employee_id', 'employees.id');
      
      if (req.organizationId) {
        query = query.where({ 'employees.organization_id': req.organizationId });
      }
      
      const attendance = await query.select('attendance_records.*', 'employees.first_name', 'employees.last_name', 'employees.employee_number');
      res.json({ success: true, data: { attendance } });
    } catch (error) {
      console.error('HR getAttendance error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async clockIn(req, res) {
    try {
      const { employeeId } = req.body;
      const today = new Date().toISOString().split('T')[0];
      const [record] = await db('attendance_records').insert({ 
        employee_id: employeeId, 
        work_date: today, 
        clock_in: new Date().toTimeString().slice(0, 8), 
        status: 'present' 
      }).returning('*');
      res.status(201).json({ success: true, data: { record } });
    } catch (error) {
      console.error('HR clockIn error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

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
      console.error('HR getLeaveRequests error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createLeaveRequest(req, res) {
    try {
      const { employeeId, leaveTypeId, startDate, endDate, reason } = req.body;
      const [request] = await db('leave_requests').insert({ 
        employee_id: employeeId, 
        leave_type_id: leaveTypeId, 
        start_date: startDate, 
        end_date: endDate, 
        reason, 
        status: 'pending' 
      }).returning('*');
      res.status(201).json({ success: true, data: { request } });
    } catch (error) {
      console.error('HR createLeaveRequest error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getPayrollRuns(req, res) {
    try {
      let query = db('payroll_runs');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const runs = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { runs } });
    } catch (error) {
      console.error('HR getPayrollRuns error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async generatePayslips(req, res) {
    const trx = await db.transaction();
    try {
      const { payrollNumber, period, paymentDate } = req.body;
      const runData = { 
        payroll_number: payrollNumber || 'PAY-' + Date.now(), 
        period, 
        payment_date: paymentDate 
      };
      if (req.organizationId) {
        runData.organization_id = req.organizationId;
      }
      const [run] = await trx('payroll_runs').insert(runData).returning('*');
      
      let employeeQuery = trx('employees');
      if (req.organizationId) {
        employeeQuery = employeeQuery.where({ organization_id: req.organizationId });
      }
      const employees = await employeeQuery;
      
      if (employees.length === 0) {
        await trx.rollback();
        return res.status(400).json({ success: false, error: 'No employees found to process payroll' });
      }
      
      const payslips = [];
      let totalGross = 0;
      let totalDeductions = 0;
      let totalNet = 0;
      
      for (const emp of employees) {
        const basic = parseFloat(emp.basic_salary || 0);
        
        // Kenyan Statutory Deductions
        // NSSF: 6% of basic up to KES 2,160
        const nssf = Math.min(basic * 0.06, 2160);
        
        // NHIF: Based on salary brackets (simplified)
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
        
        // PAYE (Simplified Kenyan Tax)
        const taxablePay = basic - nssf;
        let paye = 0;
        if (taxablePay <= 24000) paye = taxablePay * 0.10;
        else if (taxablePay <= 32333) paye = 2400 + (taxablePay - 24000) * 0.25;
        else paye = 4483.25 + (taxablePay - 32333) * 0.30;
        paye = Math.max(0, Math.round(paye));
        
        const totalDeduction = nssf + nhif + paye;
        const net = basic - totalDeduction;
        
        const [item] = await trx('payroll_items').insert({ 
          payroll_run_id: run.id, 
          employee_id: emp.id, 
          basic_pay: basic, 
          allowances: 0,
          paye, 
          nhif, 
          nssf,
          other_deductions: 0,
          net_pay: net 
        }).returning('*');
        
        const payslipNumber = 'PS-' + Date.now() + '-' + emp.employee_number;
        const [payslip] = await trx('payslips').insert({ 
          payroll_item_id: item.id, 
          payslip_number: payslipNumber, 
          issue_date: paymentDate, 
          details: { 
            basic, 
            paye, 
            nhif, 
            nssf, 
            net,
            employee_name: emp.first_name + ' ' + emp.last_name,
            employee_number: emp.employee_number,
          } 
        }).returning('*');
        
        payslips.push({
          ...payslip,
          employee_name: emp.first_name + ' ' + emp.last_name,
          employee_number: emp.employee_number,
          basic_pay: basic,
          paye,
          nhif,
          nssf,
          net_pay: net,
        });
        
        totalGross += basic;
        totalDeductions += totalDeduction;
        totalNet += net;
      }
      
      await trx('payroll_runs').where({ id: run.id }).update({ 
        total_gross: totalGross, 
        total_deductions: totalDeductions, 
        total_net: totalNet,
        status: 'processed' 
      });
      
      await trx.commit();
      res.status(201).json({ 
        success: true, 
        message: 'Payroll processed successfully', 
        data: { 
          runId: run.id,
          payslips,
          summary: {
            totalGross,
            totalDeductions,
            totalNet,
            employeeCount: employees.length,
          }
        } 
      });
    } catch (error) {
      await trx.rollback();
      console.error('HR generatePayslips error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getPayslips(req, res) {
    try {
      const payslips = await db('payslips')
        .join('payroll_items', 'payslips.payroll_item_id', 'payroll_items.id')
        .join('employees', 'payroll_items.employee_id', 'employees.id')
        .select(
          'payslips.*', 
          'employees.first_name', 
          'employees.last_name', 
          'employees.employee_number',
          'payroll_items.basic_pay', 
          'payroll_items.paye',
          'payroll_items.nhif',
          'payroll_items.nssf',
          'payroll_items.net_pay'
        );
      res.json({ success: true, data: { payslips } });
    } catch (error) {
      console.error('HR getPayslips error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getPayslipById(req, res) {
    try {
      const { payslipId } = req.params;
      const payslip = await db('payslips')
        .join('payroll_items', 'payslips.payroll_item_id', 'payroll_items.id')
        .join('employees', 'payroll_items.employee_id', 'employees.id')
        .where('payslips.id', payslipId)
        .select(
          'payslips.*', 
          'employees.first_name', 
          'employees.last_name', 
          'employees.employee_number',
          'payroll_items.basic_pay', 
          'payroll_items.paye',
          'payroll_items.nhif',
          'payroll_items.nssf',
          'payroll_items.net_pay'
        )
        .first();
      
      if (!payslip) {
        return res.status(404).json({ success: false, error: 'Payslip not found' });
      }
      
      res.json({ success: true, data: { payslip } });
    } catch (error) {
      console.error('HR getPayslipById error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new HRController();


