import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import PremiumDataGrid from '../../components/PremiumDataGrid';
import { ArrowLeftRight, Package, Store, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function TransfersPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    from_store_id: '',
    to_store_id: '',
    product_id: '',
    quantity: '',
    notes: '',
  });

  const { data: transfersData } = useQuery({
    queryKey: ['transfers'],
    queryFn: async () => {
      const res = await api.get('/transfers');
      return res.data.data?.transfers || res.data.transfers || [];
    }
  });

  const { data: storesData } = useQuery({
    queryKey: ['stores'],
    queryFn: async () => {
      const res = await api.get('/stores');
      return res.data.data?.stores || res.data.stores || [];
    }
  });

  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get('/products');
      return res.data.data?.products || res.data.products || [];
    }
  });

  const createTransfer = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/transfers', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setShowForm(false);
      setFormData({ from_store_id: '', to_store_id: '', product_id: '', quantity: '', notes: '' });
    }
  });

  const transfers = transfersData || [];
  const stores = storesData || [];
  const products = productsData || [];

  const getStatusBadge = (status: string) => {
    const styles: any = {
      pending: 'bg-yellow-50 text-yellow-600',
      in_transit: 'bg-blue-50 text-blue-600',
      completed: 'bg-green-50 text-green-600',
      cancelled: 'bg-red-50 text-red-600',
    };
    return (
      <span className={'px-2 py-1 rounded-full text-xs font-semibold ' + (styles[status] || 'bg-slate-50 text-slate-600')}>
        {status?.toUpperCase() || 'PENDING'}
      </span>
    );
  };

  const columns = [
    { key: 'transfer_number', label: 'Transfer No.' },
    {
      key: 'product_name',
      label: 'Product',
      render: (_: any, row: any) => row.product_name || '—'
    },
    {
      key: 'from_store',
      label: 'From',
      render: (_: any, row: any) => row.from_store_name || 'Main Store'
    },
    {
      key: 'to_store',
      label: 'To',
      render: (_: any, row: any) => row.to_store_name || '—'
    },
    { key: 'quantity', label: 'Quantity' },
    {
      key: 'status',
      label: 'Status',
      render: (value: string) => getStatusBadge(value)
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (value: string) => value ? new Date(value).toLocaleDateString() : '—'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Stock Transfers
          </h1>
          <p className="text-slate-600 mt-1">Transfer inventory between stores</p>
        </div>
      </div>

      {/* Transfer Stats */}
      <div className="grid grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-50">
              <ArrowLeftRight size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-slate-600">Total Transfers</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{transfers.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-yellow-50">
              <Clock size={20} className="text-yellow-600" />
            </div>
            <p className="text-sm text-slate-600">Pending</p>
          </div>
          <p className="text-3xl font-bold text-yellow-600">{transfers.filter((t: any) => t.status === 'pending').length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-50">
              <CheckCircle size={20} className="text-green-600" />
            </div>
            <p className="text-sm text-slate-600">Completed</p>
          </div>
          <p className="text-3xl font-bold text-green-600">{transfers.filter((t: any) => t.status === 'completed').length}</p>
        </div>
      </div>

      {/* Transfers Grid */}
      <PremiumDataGrid
        title="Stock Transfers"
        columns={columns}
        data={transfers}
        onAdd={() => setShowForm(true)}
      />

      {/* Add Transfer Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800 mb-6">New Stock Transfer</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">From Store *</label>
                  <select value={formData.from_store_id} onChange={(e) => setFormData({ ...formData, from_store_id: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm">
                    <option value="">Select Store</option>
                    {stores.map((store: any) => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">To Store *</label>
                  <select value={formData.to_store_id} onChange={(e) => setFormData({ ...formData, to_store_id: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm">
                    <option value="">Select Store</option>
                    {stores.map((store: any) => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Product *</label>
                <select value={formData.product_id} onChange={(e) => setFormData({ ...formData, product_id: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm">
                  <option value="">Select Product</option>
                  {products.map((product: any) => (
                    <option key={product.id} value={product.id}>{product.name} (Stock: {product.quantity})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Quantity *</label>
                <input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="0" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Notes</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" rows={2} placeholder="Optional notes..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">Cancel</button>
              <button onClick={() => createTransfer.mutate(formData)} disabled={!formData.from_store_id || !formData.to_store_id || !formData.product_id || !formData.quantity || createTransfer.isPending} className="btn-gradient">
                {createTransfer.isPending ? 'Creating...' : 'Create Transfer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
