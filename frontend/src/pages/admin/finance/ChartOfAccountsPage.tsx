import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../services/api';
import PremiumDataGrid from '../../../components/PremiumDataGrid';

export default function ChartOfAccountsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ code: '', name: '', type: 'asset', category: '' });

  const { data: accountsData, isLoading } = useQuery({
    queryKey: ['chart-of-accounts'],
    queryFn: async () => {
      const res = await api.get('/finance/accounts');
      return res.data.data.accounts || [];
    }
  });

  const createAccount = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/finance/accounts', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chart-of-accounts'] });
      setShowForm(false);
      setFormData({ code: '', name: '', type: 'asset', category: '' });
    }
  });

  const columns = [
    { key: 'code', label: 'Account Code' },
    { key: 'name', label: 'Account Name' },
    {
      key: 'type',
      label: 'Type',
      render: (value: string) => (
        <span className="px-2 py-1 rounded text-xs font-semibold" style={{
          background: value === 'asset' ? '#EFF6FC' : value === 'liability' ? '#FFF4CE' : value === 'revenue' ? '#DFF6DD' : '#FDE7E9',
          color: value === 'asset' ? '#0078D4' : value === 'liability' ? '#8A6D00' : value === 'revenue' ? '#107C10' : '#D13438'
        }}>
          {value?.toUpperCase()}
        </span>
      )
    },
    { key: 'category', label: 'Category' },
  ];

  const accountTypes = [
    { value: 'asset', label: 'Asset' },
    { value: 'liability', label: 'Liability' },
    { value: 'equity', label: 'Equity' },
    { value: 'revenue', label: 'Revenue' },
    { value: 'expense', label: 'Expense' },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">Chart of Accounts</h1>
        <p className="text-sm text-[#605E5C]">Define and manage your accounting structure</p>
      </div>

      <PremiumDataGrid
        title="Accounts"
        columns={columns}
        data={accountsData || []}
        onAdd={() => setShowForm(true)}
      />

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg w-[500px] p-6">
            <h2 className="text-lg font-bold mb-4">New Account</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Account Code *</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm"
                  placeholder="e.g., 1000"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Account Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm"
                  placeholder="e.g., Cash"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm"
                >
                  {accountTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm"
                  placeholder="e.g., Current Asset"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-[#605E5C] border border-[#8A8886] rounded">
                Cancel
              </button>
              <button
                onClick={() => createAccount.mutate(formData)}
                disabled={!formData.code || !formData.name || createAccount.isPending}
                className="px-4 py-2 text-sm bg-[#0078D4] text-white rounded disabled:opacity-50"
              >
                {createAccount.isPending ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



