import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStaffDashboard, setAuthToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      getStaffDashboard()
        .then(res => setData(res.data.data || res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []);

  if (loading) return <div className="text-center py-12">Loading...</div>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.email}</h1>
        <p className="text-gray-500 mt-1">Store Staff Dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Today Sales', value: 'KES ' + ((data?.todaySales || 0).toLocaleString()), color: 'border-amber-500' },
          { label: 'Today Orders', value: data?.todayOrders || 0, color: 'border-green-500' },
          { label: 'Pending Orders', value: data?.pendingOrders || 0, color: 'border-blue-500' },
          { label: 'Low Stock', value: data?.lowStock || 0, color: 'border-red-500' },
        ].map((s, i) => (
          <div key={i} className={'bg-white rounded-2xl shadow-sm border-t-4 ' + s.color + ' p-6'}>
            <p className="text-3xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <Link to="/admin/orders" className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition text-center">
          <p className="text-4xl mb-3">O</p>
          <p className="font-bold text-gray-800">View Orders</p>
          <p className="text-sm text-gray-500">Track and manage orders</p>
        </Link>
        <Link to="/admin/products" className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition text-center">
          <p className="text-4xl mb-3">P</p>
          <p className="font-bold text-gray-800">Products</p>
          <p className="text-sm text-gray-500">View inventory</p>
        </Link>
      </div>

      {data?.recentOrders?.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Orders</h2>
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr><th className="p-4 text-left">Order #</th><th className="p-4 text-left">Total</th><th className="p-4 text-left">Status</th><th className="p-4 text-left">Payment</th></tr>
              </thead>
              <tbody>
                {data.recentOrders.map(o => (
                  <tr key={o.id} className="border-t">
                    <td className="p-4 font-mono">{o.order_number}</td>
                    <td className="p-4">KES {parseFloat(o.total).toLocaleString()}</td>
                    <td className="p-4">{o.status}</td>
                    <td className="p-4">{o.payment_status}</td>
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
