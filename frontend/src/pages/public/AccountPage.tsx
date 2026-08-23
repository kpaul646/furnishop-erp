import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';
import api from '../../services/api';
import { Package, Clock, CheckCircle, Truck } from 'lucide-react';

const statusIcons: Record<string, any> = {
  pending: Clock, confirmed: CheckCircle, processing: Package, dispatched: Truck, delivered: CheckCircle,
};

export default function AccountPage() {
  const { user } = useAuthStore();

  const { data: orders } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => {
      const res = await api.get('/orders');
      return res.data.orders || res.data.data?.orders || [];
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-gradient-to-r from-amber-700 to-amber-900 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">{user?.email?.[0]?.toUpperCase()}</div>
          <div>
            <h1 className="text-2xl font-bold">Welcome, {user?.email}</h1>
            <p className="text-amber-200">Member</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: orders?.length || 0, color: 'bg-amber-50 text-amber-700' },
          { label: 'Active', value: orders?.filter((o: any) => !['delivered','cancelled'].includes(o.status)).length || 0, color: 'bg-blue-50 text-blue-700' },
          { label: 'Delivered', value: orders?.filter((o: any) => o.status === 'delivered').length || 0, color: 'bg-green-50 text-green-700' },
          { label: 'Total Spent', value: 'KES ' + (orders?.reduce((s: number, o: any) => s + parseFloat(o.total || 0), 0) || 0).toLocaleString(), color: 'bg-purple-50 text-purple-700' },
        ].map((s, i) => (
          <div key={i} className={'rounded-2xl p-5 text-center ' + s.color}><p className="text-2xl font-bold">{s.value}</p><p className="text-sm mt-1">{s.label}</p></div>
        ))}
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-4">My Orders</h2>
      {(!orders || orders.length === 0) ? (
        <div className="text-center py-12 bg-white rounded-2xl border">
          <Package size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No orders yet</p>
          <Link to="/shop/products" className="text-amber-700 font-medium">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order: any) => {
            const StatusIcon = statusIcons[order.status] || Clock;
            return (
              <div key={order.id} className="bg-white rounded-2xl shadow-sm border p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <StatusIcon size={20} className={order.status === 'delivered' ? 'text-green-500' : 'text-amber-500'} />
                    <div>
                      <span className="font-mono font-bold text-amber-700">{order.order_number}</span>
                      <span className={'ml-3 px-2 py-1 rounded-full text-xs font-bold ' + (order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>{order.status}</span>
                    </div>
                  </div>
                  <p className="text-xl font-bold">KES {parseFloat(order.total).toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
