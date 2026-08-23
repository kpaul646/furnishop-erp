import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Store, Package, ShoppingCart, Users, DollarSign, ArrowLeftRight, MapPin, Phone, TrendingUp, AlertTriangle } from 'lucide-react';

export default function StoreDetailPage() {
  const { id } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['store-detail', id],
    queryFn: async () => {
      const res = await api.get('/stores/' + id + '/dashboard');
      return res.data.data;
    },
  });

  if (isLoading) return <div className="text-center py-12">Loading store details...</div>;
  if (!data) return <div className="text-center py-12 text-red-500">Store not found</div>;

  const { store, inventory, orders, staff, todayStats, monthlyRevenue, transfers } = data;

  return (
    <div>
      <Link to="/admin/stores" className="text-amber-700 font-bold text-sm mb-4 inline-block hover:underline">← Back to Stores</Link>
      
      {/* Store Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center">
              <Store size={32} className="text-amber-700" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900">{store.name}</h1>
              <p className="text-gray-500 flex items-center gap-2"><MapPin size={14} /> {store.region || 'N/A'}</p>
              <p className="text-sm text-gray-400 font-mono">Code: {store.code}</p>
            </div>
          </div>
          <span className={'px-3 py-1 rounded-full text-sm font-bold ' + (store.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
            {store.is_active ? 'ACTIVE' : 'INACTIVE'}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Today's Revenue", value: 'KES ' + (todayStats?.revenue || 0).toLocaleString(), icon: DollarSign, color: 'bg-amber-50 text-amber-600' },
          { label: "Today's Orders", value: todayStats?.orders || 0, icon: ShoppingCart, color: 'bg-blue-50 text-blue-600' },
          { label: 'Monthly Revenue', value: 'KES ' + (monthlyRevenue || 0).toLocaleString(), icon: TrendingUp, color: 'bg-green-50 text-green-600' },
          { label: 'Staff', value: staff?.length || 0, icon: Users, color: 'bg-purple-50 text-purple-600' },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-500">{kpi.label}</p>
                <div className={'w-10 h-10 rounded-xl flex items-center justify-center ' + kpi.color}><Icon size={20} /></div>
              </div>
              <p className="text-xl font-black text-gray-900">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Products in Stock */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="p-6 border-b">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <Package size={20} className="text-amber-700" /> Products in Stock ({inventory?.inStock?.length || 0})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left">Product</th>
                <th className="p-4 text-left">SKU</th>
                <th className="p-4 text-left">Price</th>
                <th className="p-4 text-left">Stock</th>
                <th className="p-4 text-left">Location</th>
              </tr>
            </thead>
            <tbody>
              {(inventory?.inStock || []).map((item: any) => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">{item.name}</td>
                  <td className="p-4 font-mono text-xs">{item.sku}</td>
                  <td className="p-4 font-bold text-amber-700">KES {parseFloat(item.selling_price).toLocaleString()}</td>
                  <td className="p-4">
                    <span className={'px-2 py-0.5 rounded-full text-xs font-bold ' + (item.quantity <= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
                      {item.quantity}
                    </span>
                  </td>
                  <td className="p-4 text-gray-500">{item.location_in_store || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="p-6 border-b">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <ShoppingCart size={20} className="text-amber-700" /> Recent Orders ({orders?.length || 0})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left">Order #</th>
                <th className="p-4 text-left">Customer</th>
                <th className="p-4 text-left">Total</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Payment</th>
                <th className="p-4 text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {(orders || []).slice(0, 10).map((order: any) => (
                <tr key={order.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-mono font-bold text-amber-700">{order.order_number}</td>
                  <td className="p-4">{order.customer_email}</td>
                  <td className="p-4 font-bold">KES {parseFloat(order.total).toLocaleString()}</td>
                  <td className="p-4"><span className={'px-2 py-0.5 rounded-full text-xs font-bold ' + (order.status === 'delivered' || order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700')}>{order.status}</span></td>
                  <td className="p-4">{order.payment_status}</td>
                  <td className="p-4 text-gray-500">{new Date(order.created_at).toLocaleDateString('en-KE')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        <div className="p-6 border-b">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <Users size={20} className="text-amber-700" /> Staff ({staff?.length || 0})
          </h2>
        </div>
        <div className="p-4 flex flex-wrap gap-3">
          {(staff || []).map((s: any) => (
            <div key={s.id} className="bg-gray-50 rounded-xl px-4 py-2 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center font-bold text-amber-700 text-xs">{s.email?.[0]?.toUpperCase()}</div>
              <div>
                <p className="text-sm font-medium">{s.email}</p>
                <p className="text-xs text-gray-400">{s.role_name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transfers */}
      {transfers?.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
              <ArrowLeftRight size={20} className="text-amber-700" /> Recent Transfers
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left">Transfer #</th>
                  <th className="p-4 text-left">From</th>
                  <th className="p-4 text-left">To</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {transfers.map((t: any) => (
                  <tr key={t.id} className="border-t">
                    <td className="p-4 font-mono text-xs">{t.transfer_number}</td>
                    <td className="p-4">{t.from_store_name}</td>
                    <td className="p-4">{t.to_store_name}</td>
                    <td className="p-4"><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700">{t.status}</span></td>
                    <td className="p-4 text-gray-500">{new Date(t.created_at).toLocaleDateString('en-KE')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
