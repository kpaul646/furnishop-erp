import { useState, useEffect } from 'react';
import api, { setAuthToken } from '../../services/api';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      Promise.all([
        api.get('/products'),
        api.get('/orders'),
        api.get('/stores'),
      ]).then(([p, o, s]) => {
        const products = p.data.products || p.data.data?.products || [];
        const orders = o.data.orders || o.data.data?.orders || [];
        const stores = s.data.stores || s.data.data?.stores || [];
        const revenue = orders.reduce((sum, ord) => sum + parseFloat(ord.total || 0), 0);
        setStats({
          products: p.data.total || products.length,
          orders: o.data.total || orders.length,
          stores: stores.length,
          revenue,
        });
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) return <div className="text-center py-12 text-gray-500">Loading dashboard...</div>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here is what is happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Products', value: stats?.products || 0, color: 'border-blue-500' },
          { label: 'Total Orders', value: stats?.orders || 0, color: 'border-green-500' },
          { label: 'Active Stores', value: stats?.stores || 0, color: 'border-purple-500' },
          { label: 'Revenue', value: 'KES ' + ((stats?.revenue || 0).toLocaleString()), color: 'border-amber-500' },
        ].map((card, i) => (
          <div key={i} className={'bg-white rounded-2xl shadow-sm border-t-4 ' + card.color + ' p-6'}>
            <p className="text-3xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <a href="/admin/products" className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-2xl">P</div>
          <div><p className="font-bold text-gray-800">Manage Products</p><p className="text-sm text-gray-500">Add, edit or remove items</p></div>
        </a>
        <a href="/admin/orders" className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-2xl">O</div>
          <div><p className="font-bold text-gray-800">View Orders</p><p className="text-sm text-gray-500">Track and manage orders</p></div>
        </a>
        <a href="/admin/analytics" className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-2xl">S</div>
          <div><p className="font-bold text-gray-800">Analytics</p><p className="text-sm text-gray-500">Reports and insights</p></div>
        </a>
      </div>
    </div>
  );
}
