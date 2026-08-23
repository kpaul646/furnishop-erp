import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import api, { setAuthToken } from '../../services/api';

const STATUS_FLOW = ['pending', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled'];
const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-purple-100 text-purple-800',
  dispatched: 'bg-orange-100 text-orange-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setAuthToken(token);
    api.get('/orders').then(res => setOrders((res.data.orders || res.data.data?.orders || []) || [])).catch(() => toast.error('Failed to load orders'));
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      if (token) setAuthToken(token);
      await api.patch('/orders/' + orderId + '/status', { status: newStatus, note: 'Status updated to ' + newStatus });
      toast.success('Order ' + newStatus);
      const res = await api.get('/orders');
      setOrders((res.data.orders || res.data.data?.orders || []) || []);
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const assignDelivery = async (orderId) => {
    const person = prompt('Assign delivery person (name or ID):');
    if (!person) return;
    try {
      const token = localStorage.getItem('token');
      if (token) setAuthToken(token);
      await api.patch('/orders/' + orderId + '/status', { status: 'dispatched', note: 'Assigned to: ' + person + '. Estimated delivery: 24-48 hours' });
      toast.success('Order dispatched!');
      const res = await api.get('/orders');
      setOrders((res.data.orders || res.data.data?.orders || []) || []);
    } catch (err) {
      toast.error('Failed to dispatch');
    }
  };

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div>
      <Toaster position="top-right" />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Orders ({orders.length})</h1>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setFilter('all')} className={'px-4 py-2 rounded-full text-sm font-medium ' + (filter === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-700')}>All ({orders.length})</button>
        {STATUS_FLOW.map(status => {
          const count = orders.filter(o => o.status === status).length;
          return (
            <button key={status} onClick={() => setFilter(status)} className={'px-4 py-2 rounded-full text-sm font-medium ' + (filter === status ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-700')}>
              {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {filteredOrders.map(order => (
          <div key={order.id} className="bg-white rounded-2xl shadow-sm border p-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-mono text-amber-700 font-bold">{order.order_number}</span>
                  <span className={'px-3 py-1 rounded-full text-xs font-bold ' + (STATUS_COLORS[order.status] || 'bg-gray-100')}>{order.status.toUpperCase()}</span>
                  <span className={'px-3 py-1 rounded-full text-xs font-bold ' + (order.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800')}>{order.payment_status.toUpperCase()}</span>
                </div>
                <p className="text-sm text-gray-500">Customer: {order.customer_email} | Store: {order.store_name}</p>
                <p className="text-2xl font-bold text-gray-800 mt-2">KES {parseFloat(order.total).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                {order.status === 'pending' && <button onClick={() => updateStatus(order.id, 'confirmed')} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700">Confirm Order</button>}
                {order.status === 'confirmed' && <button onClick={() => updateStatus(order.id, 'processing')} className="bg-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-purple-700">Start Processing</button>}
                {order.status === 'processing' && <button onClick={() => assignDelivery(order.id)} className="bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-orange-700">Dispatch Order</button>}
                {order.status === 'dispatched' && <button onClick={() => updateStatus(order.id, 'delivered')} className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-700">Mark Delivered</button>}
                {(order.status === 'pending' || order.status === 'confirmed') && <button onClick={() => updateStatus(order.id, 'cancelled')} className="bg-red-100 text-red-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-200">Cancel</button>}
              </div>
            </div>
          </div>
        ))}
        {filteredOrders.length === 0 && <div className="text-center py-12 text-gray-400"><p className="text-5xl mb-3">O</p><p>No orders found.</p></div>}
      </div>
    </div>
  );
}

