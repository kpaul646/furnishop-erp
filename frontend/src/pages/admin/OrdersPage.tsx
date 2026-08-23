import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import PremiumDataGrid from '../../components/PremiumDataGrid';
import { ShoppingCart, TrendingUp, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await api.get('/orders');
      return res.data.data?.orders || res.data.orders || [];
    },
    refetchInterval: 30000,
  });

  const orders = ordersData || [];
  const pendingOrders = orders.filter((o: any) => ['pending', 'confirmed'].includes(o.status));
  const completedOrders = orders.filter((o: any) => o.status === 'delivered');
  const totalRevenue = orders.reduce((sum: number, o: any) => sum + parseFloat(o.total || 0), 0);

  const updateOrderStatus = useMutation({
    mutationFn: async ({ orderId, status }: any) => {
      const res = await api.patch('/orders/' + orderId + '/status', { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    }
  });

  const getStatusBadge = (status: string) => {
    const styles: any = {
      pending: 'bg-yellow-50 text-yellow-600',
      confirmed: 'bg-blue-50 text-blue-600',
      processing: 'bg-purple-50 text-purple-600',
      shipped: 'bg-indigo-50 text-indigo-600',
      delivered: 'bg-green-50 text-green-600',
      cancelled: 'bg-red-50 text-red-600',
    };
    return (
      <span className={'px-2 py-1 rounded-full text-xs font-semibold ' + (styles[status] || 'bg-slate-50 text-slate-600')}>
        {status.toUpperCase()}
      </span>
    );
  };

  const columns = [
    { key: 'order_number', label: 'Order No.' },
    { 
      key: 'customer',
      label: 'Customer',
      render: (_: any, row: any) => row.customer_email || row.user_email || 'Walk-in'
    },
    {
      key: 'total',
      label: 'Total',
      render: (value: number) => value ? 'KES ' + value.toLocaleString() : '—'
    },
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
    {
      key: 'actions',
      label: 'Actions',
      render: (_: any, row: any) => (
        <select
          value={row.status}
          onChange={(e) => updateOrderStatus.mutate({ orderId: row.id, status: e.target.value })}
          className="text-xs border border-slate-300 rounded-lg px-2 py-1 bg-white"
        >
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      )
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Orders
          </h1>
          <p className="text-slate-600 mt-1">Manage and track customer orders</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 stagger-children">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-50">
              <ShoppingCart size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-slate-600">Total Orders</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{orders.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-yellow-50">
              <Clock size={20} className="text-yellow-600" />
            </div>
            <p className="text-sm text-slate-600">Pending</p>
          </div>
          <p className="text-3xl font-bold text-yellow-600">{pendingOrders.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-50">
              <CheckCircle size={20} className="text-green-600" />
            </div>
            <p className="text-sm text-slate-600">Completed</p>
          </div>
          <p className="text-3xl font-bold text-green-600">{completedOrders.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-50">
              <TrendingUp size={20} className="text-purple-600" />
            </div>
            <p className="text-sm text-slate-600">Revenue</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">KES {totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      {/* Orders Grid */}
      <PremiumDataGrid
        title="Orders"
        columns={columns}
        data={orders}
      />
    </div>
  );
}
