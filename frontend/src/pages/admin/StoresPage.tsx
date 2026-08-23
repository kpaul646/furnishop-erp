import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import PremiumDataGrid from '../../components/PremiumDataGrid';
import { Store, MapPin, Phone, Package, Plus, TrendingUp } from 'lucide-react';

export default function StoresPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    manager_name: '',
  });

  const { data: storesData } = useQuery({
    queryKey: ['stores'],
    queryFn: async () => {
      const res = await api.get('/stores');
      return res.data.data?.stores || res.data.stores || [];
    }
  });

  const createStore = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/stores', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      setShowForm(false);
      setFormData({ name: '', address: '', phone: '', email: '', manager_name: '' });
    }
  });

  const stores = storesData || [];

  const columns = [
    {
      key: 'name',
      label: 'Store Name',
      render: (value: string) => (
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-blue-50">
            <Store size={16} className="text-blue-600" />
          </div>
          <span className="font-semibold">{value}</span>
        </div>
      )
    },
    {
      key: 'address',
      label: 'Location',
      render: (value: string) => (
        <span className="flex items-center gap-1 text-sm">
          <MapPin size={14} className="text-slate-400" />
          {value || '—'}
        </span>
      )
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (value: string) => (
        <span className="flex items-center gap-1 text-sm">
          <Phone size={14} className="text-slate-400" />
          {value || '—'}
        </span>
      )
    },
    { key: 'email', label: 'Email' },
    { key: 'manager_name', label: 'Manager' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Stores & Warehouses
          </h1>
          <p className="text-slate-600 mt-1">Manage your store locations and inventory points</p>
        </div>
      </div>

      {/* Store Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-50">
              <Store size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-slate-600">Total Stores</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{stores.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-50">
              <MapPin size={20} className="text-green-600" />
            </div>
            <p className="text-sm text-slate-600">Active Locations</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{stores.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-50">
              <Package size={20} className="text-purple-600" />
            </div>
            <p className="text-sm text-slate-600">Total Capacity</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{stores.length * 1000}+</p>
        </div>
      </div>

      {/* Stores Grid */}
      <PremiumDataGrid
        title="Store Locations"
        columns={columns}
        data={stores}
        onAdd={() => setShowForm(true)}
      />

      {/* Add Store Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Add New Store</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Store Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="e.g., Nairobi Branch" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Address</label>
                <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="Street, City" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone</label>
                  <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="+254..." />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="store@example.com" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Manager Name</label>
                <input type="text" value={formData.manager_name} onChange={(e) => setFormData({ ...formData, manager_name: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="John Doe" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">Cancel</button>
              <button onClick={() => createStore.mutate(formData)} disabled={!formData.name || createStore.isPending} className="btn-gradient">
                {createStore.isPending ? 'Creating...' : 'Create Store'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
