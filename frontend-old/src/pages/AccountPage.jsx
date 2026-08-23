import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { setAuthToken } from '../services/api';
import BackButton from '../components/BackButton';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: '1', desc: 'We received your order' },
  { key: 'confirmed', label: 'Confirmed', icon: '2', desc: 'Order confirmed by store' },
  { key: 'processing', label: 'Processing', icon: '3', desc: 'Preparing your items' },
  { key: 'dispatched', label: 'Dispatched', icon: '4', desc: 'On the way to you' },
  { key: 'delivered', label: 'Delivered', icon: '5', desc: 'Enjoy your furniture!' },
];

export default function AccountPage() {
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      Promise.all([api.get('/auth/me'), api.get('/orders')])
        .then(([u, o]) => {
          setUser(u.data.user);
          setOrders(o.data.orders || []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto border-4 border-amber-200 border-t-amber-700 rounded-full animate-spin" />
          <p className="mt-4 text-gray-500">Loading your account...</p>
        </div>
      </div>
    );
  }

  const getStatusIndex = (status) => STATUS_STEPS.findIndex(s => s.key === status);
  const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'delivered');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <BackButton className="mb-6 text-white border-white/30 hover:border-white hover:bg-white/10" />
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-bold shadow-xl border border-white/30">
              {user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-4xl font-bold">Welcome back!</h1>
              <p className="text-amber-200 text-lg mt-1">{user?.email}</p>
              <p className="text-amber-300 text-sm mt-1">Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-KE', { month: 'long', year: 'numeric' }) : '2026'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-4 divide-x">
            {[
              { value: orders.length, label: 'Total Orders', icon: 'O', color: 'text-amber-700' },
              { value: activeOrders.length, label: 'Active', icon: 'P', color: 'text-purple-700' },
              { value: completedOrders.length, label: 'Delivered', icon: 'D', color: 'text-green-700' },
              { value: 'KES ' + orders.filter(o => o.status === 'delivered').reduce((s, o) => s + parseFloat(o.total || 0), 0).toLocaleString(), label: 'Total Spent', icon: 'S', color: 'text-blue-700' },
            ].map((stat, i) => (
              <div key={i} className="py-6 px-6 text-center">
                <p className={'text-3xl font-bold ' + stat.color}>{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-2xl p-1.5 mb-8 max-w-xs">
          {['orders', 'profile'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={'flex-1 py-3 px-6 rounded-xl text-sm font-bold transition-all ' + (activeTab === tab ? 'bg-white text-gray-900 shadow-lg' : 'text-gray-500 hover:text-gray-700')}>
              {tab === 'orders' ? 'My Orders' : 'Profile'}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <>
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl shadow-sm border p-16 text-center">
                <div className="text-8xl mb-6">S</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
                <p className="text-gray-500 mb-6">Start shopping and your orders will appear here.</p>
                <Link to="/products" className="inline-block bg-amber-700 text-white px-8 py-4 rounded-2xl font-bold hover:bg-amber-800 transition shadow-lg">
                  Browse Products
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="bg-white rounded-3xl shadow-sm border overflow-hidden hover:shadow-lg transition-all duration-300">
                    {/* Order Header */}
                    <div className="p-6 cursor-pointer" onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}>
                      <div className="flex items-start justify-between flex-wrap gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-mono text-amber-700 font-bold text-lg">{order.order_number}</span>
                            <span className={'px-3 py-1.5 rounded-full text-xs font-bold ' + (
                              order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                              order.status === 'dispatched' ? 'bg-orange-100 text-orange-700' :
                              'bg-blue-100 text-blue-700'
                            )}>
                              {order.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-2xl font-bold text-gray-800">KES {parseFloat(order.total).toLocaleString()}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {new Date(order.created_at).toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-500">{order.payment_status === 'paid' ? 'Paid' : 'Pending Payment'}</p>
                          <p className="text-xs text-gray-400 mt-1">Click to {selectedOrder?.id === order.id ? 'collapse' : 'track'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Tracking Timeline */}
                    {selectedOrder?.id === order.id && (
                      <div className="border-t bg-gradient-to-b from-gray-50 to-white p-6">
                        {order.status === 'cancelled' ? (
                          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                            <div className="text-4xl mb-3">X</div>
                            <p className="text-red-700 font-bold text-lg">Order Cancelled</p>
                            <p className="text-red-600 text-sm mt-1">This order has been cancelled.</p>
                          </div>
                        ) : (
                          <div>
                            <h3 className="font-bold text-gray-800 mb-6 text-lg">Order Progress</h3>
                            <div className="relative">
                              {STATUS_STEPS.map((step, i) => {
                                const currentIndex = getStatusIndex(order.status);
                                const isCompleted = i <= currentIndex;
                                const isCurrent = i === currentIndex;
                                
                                return (
                                  <div key={step.key} className="flex items-start gap-5 pb-8 last:pb-0">
                                    {i < STATUS_STEPS.length - 1 && (
                                      <div className="absolute left-[23px] top-12 bottom-0 w-0.5">
                                        <div className="w-full bg-gray-200 h-full" />
                                        {isCompleted && <div className="absolute top-0 left-0 w-full bg-amber-500 transition-all duration-500" style={{ height: '100%' }} />}
                                      </div>
                                    )}
                                    
                                    <div className={'relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold border-2 flex-shrink-0 transition-all duration-300 ' + 
                                      (isCompleted ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200' : 
                                       isCurrent ? 'bg-white border-amber-500 text-amber-500 shadow-lg' : 
                                       'bg-white border-gray-300 text-gray-400')}>
                                      {isCompleted && !isCurrent ? 'OK' : step.icon}
                                    </div>
                                    
                                    <div className="flex-1 pt-1">
                                      <p className={'font-bold text-lg ' + (isCurrent ? 'text-amber-700' : isCompleted ? 'text-gray-800' : 'text-gray-400')}>
                                        {step.label}
                                      </p>
                                      <p className={'text-sm mt-0.5 ' + (isCompleted ? 'text-gray-500' : 'text-gray-400')}>
                                        {step.desc}
                                      </p>
                                      {isCurrent && order.status === 'dispatched' && (
                                        <div className="mt-3 bg-orange-50 border border-orange-200 rounded-2xl p-4">
                                          <p className="text-orange-700 font-bold">Your order is on the way!</p>
                                          <p className="text-orange-600 text-sm mt-1">Estimated delivery: 24-48 hours. Our delivery team will contact you.</p>
                                        </div>
                                      )}
                                      {isCurrent && order.status === 'delivered' && (
                                        <div className="mt-3 bg-green-50 border border-green-200 rounded-2xl p-4">
                                          <p className="text-green-700 font-bold">Delivered Successfully!</p>
                                          <p className="text-green-600 text-sm mt-1">Thank you for shopping with FurniShop. Enjoy your furniture!</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-3xl shadow-sm border p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Profile Information</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-2xl p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Email</p>
                <p className="font-bold text-gray-800 text-lg">{user?.email}</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Account Type</p>
                <p className="font-bold text-gray-800 text-lg">{user?.roles?.map(r => r.name).join(', ') || 'Customer'}</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Member Since</p>
                <p className="font-bold text-gray-800 text-lg">{user?.created_at ? new Date(user.created_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</p>
              </div>
              <div className="bg-gray-50 rounded-2xl p-5">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Total Orders</p>
                <p className="font-bold text-gray-800 text-lg">{orders.length}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
