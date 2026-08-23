import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../services/api';
import WorkflowStepper from '../../../components/WorkflowStepper';
import { 
  UserPlus, CheckCircle, ShieldCheck, Ban, Eye, AlertTriangle, 
  Search, Download, Building2, CreditCard, Phone, MapPin, FileText 
} from 'lucide-react';

export default function EmployeesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [formData, setFormData] = useState({
    employeeNumber: '',
    firstName: '',
    lastName: '',
    nationalId: '',
    hireDate: new Date().toISOString().split('T')[0],
    basicSalary: '',
    bankName: '',
    bankAccount: '',
    bankBranch: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    physicalAddress: '',
    kraPin: '',
    nhifNumber: '',
    nssfNumber: '',
  });

  const { data: employeesData, isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await api.get('/hr/employees');
      return res.data.data.employees || [];
    }
  });

  const { data: ghostCheck } = useQuery({
    queryKey: ['ghost-check'],
    queryFn: async () => {
      const res = await api.get('/payroll-workflow/ghost-worker-check');
      return res.data.data || {};
    }
  });

  const createEmployee = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/hr/employees', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setShowForm(false);
      alert('Employee created as DRAFT. Pending approval.');
    }
  });

  const approveEmployee = useMutation({
    mutationFn: async (employeeId: string) => {
      const res = await api.post('/payroll-workflow/employees/' + employeeId + '/approve');
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      alert('Employee approved successfully!');
    }
  });

  const verifyEmployee = useMutation({
    mutationFn: async (employeeId: string) => {
      const res = await api.post('/payroll-workflow/employees/' + employeeId + '/verify');
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      alert('Employee verified successfully!');
    }
  });

  const suspendEmployee = useMutation({
    mutationFn: async (employeeId: string) => {
      const res = await api.post('/payroll-workflow/employees/' + employeeId + '/suspend');
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      alert('Employee suspended');
    }
  });

  const employees = employeesData || [];
  
  const filteredEmployees = employees.filter((emp: any) => {
    const matchesSearch = (emp.first_name + ' ' + emp.last_name + ' ' + emp.employee_number + ' ' + emp.national_id).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getWorkflowSteps = (employee: any) => {
    const steps = [];
    
    // Step 1: Created
    steps.push({ label: 'Created', status: 'completed' });
    
    // Step 2: Approved
    if (employee.status === 'active' || employee.status === 'suspended') {
      steps.push({ label: 'Approved', status: 'completed' });
    } else if (employee.status === 'draft') {
      steps.push({ label: 'Approved', status: 'current' });
    } else {
      steps.push({ label: 'Approved', status: 'locked' });
    }
    
    // Step 3: Verified
    if (employee.verified_at) {
      steps.push({ label: 'Verified', status: 'completed' });
    } else if (employee.status === 'active') {
      steps.push({ label: 'Verified', status: 'current' });
    } else {
      steps.push({ label: 'Verified', status: 'locked' });
    }
    
    // Step 4: Payroll Eligible
    if (employee.verified_at && employee.status === 'active') {
      steps.push({ label: 'Eligible', status: 'completed' });
    } else {
      steps.push({ label: 'Eligible', status: 'locked' });
    }
    
    return steps;
  };

  const getStatusBadge = (status: string) => {
    const styles: any = {
      draft: 'bg-amber-50 text-amber-700 border-amber-200',
      active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      suspended: 'bg-red-50 text-red-700 border-red-200',
      terminated: 'bg-slate-50 text-slate-600 border-slate-200',
    };
    const labels: any = {
      draft: 'DRAFT - Pending Approval',
      active: 'ACTIVE',
      suspended: 'SUSPENDED',
      terminated: 'TERMINATED',
    };
    return (
      <span className={'px-3 py-1 rounded-full text-xs font-semibold border ' + (styles[status] || styles.draft)}>
        {labels[status] || status?.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employee Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage employee lifecycle: Create → Approve → Verify → Payroll</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition shadow-lg shadow-blue-200">
          <UserPlus size={16} /> Register Employee
        </button>
      </div>

      {/* Ghost Worker Alert */}
      {(ghostCheck?.unverifiedActiveEmployees > 0 || ghostCheck?.activeEmployeesWithoutBankDetails > 0 || 
        ghostCheck?.duplicateNationalIds?.length > 0 || ghostCheck?.duplicateBankAccounts?.length > 0) && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-red-500 mt-0.5" />
            <div>
              <p className="font-bold text-red-700">Compliance Alerts</p>
              <ul className="text-sm text-red-600 mt-1 space-y-1">
                {ghostCheck?.unverifiedActiveEmployees > 0 && (
                  <li>• {ghostCheck.unverifiedActiveEmployees} active employee(s) pending verification</li>
                )}
                {ghostCheck?.activeEmployeesWithoutBankDetails > 0 && (
                  <li>• {ghostCheck.activeEmployeesWithoutBankDetails} employee(s) missing bank details</li>
                )}
                {ghostCheck?.duplicateNationalIds?.length > 0 && (
                  <li>• Duplicate National ID(s) detected</li>
                )}
                {ghostCheck?.duplicateBankAccounts?.length > 0 && (
                  <li>• Duplicate bank account(s) detected</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-5">
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Employees</p>
              <p className="text-3xl font-bold text-slate-800 mt-2">{employees.length}</p>
            </div>
            <div className="p-3 bg-slate-100 rounded-lg">
              <Building2 size={20} className="text-slate-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Pending Approval</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">{employees.filter((e: any) => e.status === 'draft').length}</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg">
              <FileText size={20} className="text-amber-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Active</p>
              <p className="text-3xl font-bold text-emerald-600 mt-2">{employees.filter((e: any) => e.status === 'active').length}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <CheckCircle size={20} className="text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Verified & Eligible</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{employees.filter((e: any) => e.verified_at && e.status === 'active').length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <ShieldCheck size={20} className="text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, employee number, or National ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
        <button className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 rounded-lg text-sm hover:bg-slate-50 transition">
          <Download size={16} /> Export
        </button>
      </div>

      {/* Employees Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">National ID</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">Basic Salary</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-wider">Workflow</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee: any) => (
                <tr key={employee.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                        {employee.first_name?.[0]}{employee.last_name?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">{employee.first_name} {employee.last_name}</p>
                        <p className="text-xs text-slate-500">{employee.employee_number}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{employee.national_id || '—'}</td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-slate-800">
                    {employee.basic_salary ? 'KES ' + parseFloat(employee.basic_salary).toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-3">{getStatusBadge(employee.status)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <div className={'w-3 h-3 rounded-full ' + (employee.status !== 'terminated' ? 'bg-green-500' : 'bg-slate-300')} title="Created" />
                      <div className={'w-6 h-0.5 ' + (employee.status === 'active' || employee.status === 'suspended' ? 'bg-green-500' : 'bg-slate-200')} />
                      <div className={'w-3 h-3 rounded-full ' + (employee.status === 'active' || employee.status === 'suspended' ? 'bg-green-500' : 'bg-slate-300')} title="Approved" />
                      <div className={'w-6 h-0.5 ' + (employee.verified_at ? 'bg-green-500' : 'bg-slate-200')} />
                      <div className={'w-3 h-3 rounded-full ' + (employee.verified_at ? 'bg-green-500' : 'bg-slate-300')} title="Verified" />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => { setSelectedEmployee(employee); setShowDetails(true); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition" title="View">
                        <Eye size={15} />
                      </button>
                      {employee.status === 'draft' && (
                        <button onClick={() => approveEmployee.mutate(employee.id)} className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 transition" title="Approve">
                          <CheckCircle size={15} />
                        </button>
                      )}
                      {employee.status === 'active' && !employee.verified_at && (
                        <button onClick={() => verifyEmployee.mutate(employee.id)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition" title="Verify">
                          <ShieldCheck size={15} />
                        </button>
                      )}
                      {employee.status === 'active' && (
                        <button onClick={() => suspendEmployee.mutate(employee.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition" title="Suspend">
                          <Ban size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    No employees found. Click "Register Employee" to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Details Modal */}
      {showDetails && selectedEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[600px] p-6 max-h-[90vh] overflow-y-auto modal-animation shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">Employee Details</h2>
              <button onClick={() => setShowDetails(false)} className="p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>

            {/* Workflow Stepper */}
            <WorkflowStepper steps={getWorkflowSteps(selectedEmployee)} />

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Full Name</p>
                  <p className="font-semibold text-slate-800">{selectedEmployee.first_name} {selectedEmployee.last_name}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Employee Number</p>
                  <p className="font-semibold text-slate-800">{selectedEmployee.employee_number}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">National ID</p>
                  <p className="font-semibold text-slate-800">{selectedEmployee.national_id || '—'}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Basic Salary</p>
                  <p className="font-semibold text-slate-800">KES {selectedEmployee.basic_salary}</p>
                </div>
                {selectedEmployee.bank_name && (
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs text-slate-500">Bank</p>
                    <p className="font-semibold text-slate-800">{selectedEmployee.bank_name} - {selectedEmployee.bank_account}</p>
                  </div>
                )}
                {selectedEmployee.emergency_contact_name && (
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs text-slate-500">Emergency Contact</p>
                    <p className="font-semibold text-slate-800">{selectedEmployee.emergency_contact_name} ({selectedEmployee.emergency_contact_phone})</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
              <button onClick={() => setShowDetails(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">Close</button>
              {selectedEmployee.status === 'draft' && (
                <button onClick={() => { approveEmployee.mutate(selectedEmployee.id); setShowDetails(false); }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
                  Approve Employee
                </button>
              )}
              {selectedEmployee.status === 'active' && !selectedEmployee.verified_at && (
                <button onClick={() => { verifyEmployee.mutate(selectedEmployee.id); setShowDetails(false); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
                  Verify Employee
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[800px] p-6 max-h-[90vh] overflow-y-auto modal-animation shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Register New Employee</h2>
                <p className="text-xs text-slate-500 mt-1">Employee will be created as DRAFT and require approval</p>
              </div>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <Building2 size={16} className="text-blue-600" /> Personal Information
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Employee Number</label>
                    <input type="text" value={formData.employeeNumber} onChange={(e) => setFormData({ ...formData, employeeNumber: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="EMP-001" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Hire Date</label>
                    <input type="date" value={formData.hireDate} onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">National ID *</label>
                    <input type="text" value={formData.nationalId} onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="12345678" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">First Name *</label>
                    <input type="text" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="John" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name *</label>
                    <input type="text" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Doe" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">KRA PIN</label>
                    <input type="text" value={formData.kraPin} onChange={(e) => setFormData({ ...formData, kraPin: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="A123456789B" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">NHIF Number</label>
                    <input type="text" value={formData.nhifNumber} onChange={(e) => setFormData({ ...formData, nhifNumber: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">NSSF Number</label>
                    <input type="text" value={formData.nssfNumber} onChange={(e) => setFormData({ ...formData, nssfNumber: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <CreditCard size={16} className="text-emerald-600" /> Bank Details
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bank Name</label>
                    <input type="text" value={formData.bankName} onChange={(e) => setFormData({ ...formData, bankName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="KCB Bank" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Account Number</label>
                    <input type="text" value={formData.bankAccount} onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="1234567890" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Branch</label>
                    <input type="text" value={formData.bankBranch} onChange={(e) => setFormData({ ...formData, bankBranch: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Nairobi" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Basic Salary (KES) *</label>
                    <input type="number" value={formData.basicSalary} onChange={(e) => setFormData({ ...formData, basicSalary: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="50000" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                  <Phone size={16} className="text-orange-600" /> Emergency Contact
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Name</label>
                    <input type="text" value={formData.emergencyContactName} onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Phone</label>
                    <input type="text" value={formData.emergencyContactPhone} onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
              <button onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition">Cancel</button>
              <button onClick={() => createEmployee.mutate(formData)} disabled={!formData.firstName || !formData.lastName || !formData.nationalId || !formData.basicSalary || createEmployee.isPending} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50">
                {createEmployee.isPending ? 'Creating...' : 'Register as Draft'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
