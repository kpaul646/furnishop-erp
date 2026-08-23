import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import PremiumDataGrid from '../../components/PremiumDataGrid';
import { Users, UserPlus, Shield, CheckCircle, XCircle } from 'lucide-react';

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'customer',
  });

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/admin/users');
      return res.data.data?.users || [];
    }
  });

  const createUser = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/auth/register', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setShowForm(false);
      setFormData({ email: '', password: '', firstName: '', lastName: '', role: 'customer' });
    }
  });

  const users = usersData || [];

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (_: any, row: any) => row.first_name || row.email?.split('@')[0] || 'User'
    },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (value: string) => (
        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600">
          {value?.toUpperCase() || 'CUSTOMER'}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: string) => (
        <span className="flex items-center gap-1 text-xs font-semibold text-green-600">
          <CheckCircle size={12} /> Active
        </span>
      )
    },
    {
      key: 'created_at',
      label: 'Joined',
      render: (value: string) => value ? new Date(value).toLocaleDateString() : '—'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Users & Roles
          </h1>
          <p className="text-slate-600 mt-1">Manage system users and permissions</p>
        </div>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-50">
              <Users size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-slate-600">Total Users</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{users.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-50">
              <Shield size={20} className="text-green-600" />
            </div>
            <p className="text-sm text-slate-600">Admins</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{users.filter((u: any) => u.role === 'admin' || u.role === 'super_admin').length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-50">
              <UserPlus size={20} className="text-purple-600" />
            </div>
            <p className="text-sm text-slate-600">Customers</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{users.filter((u: any) => u.role === 'customer' || !u.role).length}</p>
        </div>
      </div>

      {/* Users Grid */}
      <PremiumDataGrid
        title="Users"
        columns={columns}
        data={users}
        onAdd={() => setShowForm(true)}
      />

      {/* Add User Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Add New User</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email *</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="user@example.com" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password *</label>
                <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="••••••••" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Role</label>
                <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm">
                  <option value="customer">Customer</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">Cancel</button>
              <button onClick={() => createUser.mutate(formData)} disabled={!formData.email || !formData.password || createUser.isPending} className="btn-gradient">
                {createUser.isPending ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
