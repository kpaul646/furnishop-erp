import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../services/api';
import { DollarSign, Users, TrendingUp, Download, Eye, FileText, CheckCircle } from 'lucide-react';

export default function PayrollPage() {
  const queryClient = useQueryClient();
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [selectedPayslip, setSelectedPayslip] = useState<any>(null);
  const [formData, setFormData] = useState({
    payrollNumber: '',
    period: new Date().toISOString().slice(0, 7),
    paymentDate: new Date().toISOString().split('T')[0],
  });

  const { data: payrollRuns } = useQuery({
    queryKey: ['payroll-runs'],
    queryFn: async () => {
      const res = await api.get('/hr/payroll-runs');
      return res.data.data.runs || [];
    }
  });

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await api.get('/hr/employees');
      return res.data.data.employees || [];
    }
  });

  const { data: payslips } = useQuery({
    queryKey: ['payslips'],
    queryFn: async () => {
      const res = await api.get('/hr/payslips');
      return res.data.data.payslips || [];
    }
  });

  const generatePayroll = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/hr/payroll/generate', data);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payroll-runs'] });
      queryClient.invalidateQueries({ queryKey: ['payslips'] });
      setShowProcessModal(false);
      alert('Payroll processed successfully! ' + (data.data?.payslips?.length || 0) + ' payslips generated.');
    },
    onError: (error: any) => {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  });

  const totalEmployees = employees?.length || 0;
  const totalBasicSalary = (employees || []).reduce((sum: number, emp: any) => sum + (parseFloat(emp.basic_salary) || 0), 0);
  const totalNetPay = (payslips || []).reduce((sum: number, p: any) => sum + (parseFloat(p.net_pay) || 0), 0);

  const handleDownloadPayslip = (payslip: any) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Payslip - ' + payslip.payslip_number + '</title>');
      printWindow.document.write('<style>');
      printWindow.document.write('body { font-family: Arial, sans-serif; padding: 40px; }');
      printWindow.document.write('.header { text-align: center; border-bottom: 2px solid #2563EB; padding-bottom: 20px; margin-bottom: 30px; }');
      printWindow.document.write('h1 { color: #2563EB; font-size: 24px; margin: 0; }');
      printWindow.document.write('.payslip-info { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }');
      printWindow.document.write('.info-item { padding: 10px; background: #F8FAFC; border-radius: 8px; }');
      printWindow.document.write('.info-label { font-size: 11px; color: #64748B; text-transform: uppercase; font-weight: bold; }');
      printWindow.document.write('.info-value { font-size: 14px; color: #1E293B; margin-top: 4px; }');
      printWindow.document.write('table { width: 100%; border-collapse: collapse; margin-top: 20px; }');
      printWindow.document.write('th { background: #2563EB; color: white; padding: 12px; text-align: left; font-size: 12px; }');
      printWindow.document.write('td { padding: 12px; border-bottom: 1px solid #E2E8F0; font-size: 13px; }');
      printWindow.document.write('.total { font-weight: bold; background: #F8FAFC; }');
      printWindow.document.write('.net-pay { background: #2563EB; color: white; font-size: 16px; font-weight: bold; }');
      printWindow.document.write('</style>');
      printWindow.document.write('</head><body>');
      printWindow.document.write('<div class="header">');
      printWindow.document.write('<h1>FURNISHOP - PAYSLIP</h1>');
      printWindow.document.write('<p style="color: #64748B;">Official Payslip Document</p>');
      printWindow.document.write('</div>');
      printWindow.document.write('<div class="payslip-info">');
      printWindow.document.write('<div class="info-item"><div class="info-label">Employee</div><div class="info-value">' + payslip.first_name + ' ' + payslip.last_name + '</div></div>');
      printWindow.document.write('<div class="info-item"><div class="info-label">Employee Number</div><div class="info-value">' + payslip.employee_number + '</div></div>');
      printWindow.document.write('<div class="info-item"><div class="info-label">Payslip Number</div><div class="info-value">' + payslip.payslip_number + '</div></div>');
      printWindow.document.write('<div class="info-item"><div class="info-label">Issue Date</div><div class="info-value">' + payslip.issue_date + '</div></div>');
      printWindow.document.write('</div>');
      printWindow.document.write('<table>');
      printWindow.document.write('<thead><tr><th>Description</th><th>Amount (KES)</th></tr></thead>');
      printWindow.document.write('<tbody>');
      printWindow.document.write('<tr><td>Basic Pay</td><td>' + (parseFloat(payslip.basic_pay) || 0).toLocaleString() + '</td></tr>');
      printWindow.document.write('<tr><td>PAYE (Tax)</td><td>-' + (parseFloat(payslip.paye) || 0).toLocaleString() + '</td></tr>');
      printWindow.document.write('<tr><td>NHIF</td><td>-' + (parseFloat(payslip.nhif) || 0).toLocaleString() + '</td></tr>');
      printWindow.document.write('<tr><td>NSSF</td><td>-' + (parseFloat(payslip.nssf) || 0).toLocaleString() + '</td></tr>');
      printWindow.document.write('<tr class="total"><td>Total Deductions</td><td>-' + ((parseFloat(payslip.paye) || 0) + (parseFloat(payslip.nhif) || 0) + (parseFloat(payslip.nssf) || 0)).toLocaleString() + '</td></tr>');
      printWindow.document.write('<tr class="net-pay"><td>NET PAY</td><td>' + (parseFloat(payslip.net_pay) || 0).toLocaleString() + '</td></tr>');
      printWindow.document.write('</tbody></table>');
      printWindow.document.write('<p style="text-align: center; margin-top: 40px; color: #64748B; font-size: 12px;">This is a computer-generated document. No signature required.</p>');
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Payroll
          </h1>
          <p className="text-slate-600 mt-1">Process salaries, PAYE, NHIF, NSSF</p>
        </div>
        <button onClick={() => setShowProcessModal(true)} className="btn-gradient flex items-center gap-2">
          <DollarSign size={16} /> Process Payroll
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-50">
              <Users size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-slate-600">Employees</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{totalEmployees}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-50">
              <DollarSign size={20} className="text-green-600" />
            </div>
            <p className="text-sm text-slate-600">Total Basic Salary</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">KES {totalBasicSalary.toLocaleString()}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-50">
              <TrendingUp size={20} className="text-purple-600" />
            </div>
            <p className="text-sm text-slate-600">Total Net Pay</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">KES {totalNetPay.toLocaleString()}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-orange-50">
              <FileText size={20} className="text-orange-600" />
            </div>
            <p className="text-sm text-slate-600">Payslips Generated</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{payslips?.length || 0}</p>
        </div>
      </div>

      {/* Payslips Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-bold text-slate-800">Recent Payslips</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">Payslip No.</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">Employee</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">Basic Pay</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">PAYE</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">Net Pay</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payslips?.map((payslip: any) => (
                <tr key={payslip.id} className="hover:bg-blue-50/50 transition">
                  <td className="px-4 py-3 text-sm font-mono">{payslip.payslip_number}</td>
                  <td className="px-4 py-3 text-sm">{payslip.first_name} {payslip.last_name}</td>
                  <td className="px-4 py-3 text-sm text-right">KES {(parseFloat(payslip.basic_pay) || 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-right text-red-600">-KES {(parseFloat(payslip.paye) || 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-right font-bold text-green-600">KES {(parseFloat(payslip.net_pay) || 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleDownloadPayslip(payslip)}
                      className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition"
                      title="Download PDF"
                    >
                      <Download size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {(!payslips || payslips.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    No payslips yet. Add employees and process payroll.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Process Payroll Modal */}
      {showProcessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Process Payroll</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Payroll Number</label>
                <input
                  type="text"
                  value={formData.payrollNumber}
                  onChange={(e) => setFormData({ ...formData, payrollNumber: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
                  placeholder="Leave empty for auto-generated"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Period</label>
                <input
                  type="month"
                  value={formData.period}
                  onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Payment Date</label>
                <input
                  type="date"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowProcessModal(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">
                Cancel
              </button>
              <button
                onClick={() => generatePayroll.mutate(formData)}
                disabled={generatePayroll.isPending || totalEmployees === 0}
                className="btn-gradient"
              >
                {generatePayroll.isPending ? 'Processing...' : 'Generate Payslips'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
