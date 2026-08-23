import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { generatePDFReport } from '../../utils/generatePDF';

import api, { setAuthToken } from '../../services/api';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#f97316', '#14b8a6'];

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      api.get('/analytics')
        .then(res => setData(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-700 rounded-full animate-spin" />
    </div>
  );

  if (!data) return <p className="text-center py-12 text-red-500">Failed to load analytics</p>;

  const formatKES = (val) => 'KES ' + (val || 0).toLocaleString();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
        <p className="text-gray-500 mt-1">Sales performance and business insights</p><button onClick={() => generatePDFReport(data)} className="mt-4 flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-red-700 transition shadow-lg text-sm"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>Download PDF Report</button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: formatKES(data.summary.totalRevenue), change: 'All time', icon: 'R', color: 'from-amber-500 to-orange-600' },
          { label: 'Total Orders', value: data.summary.totalOrders, change: 'All time', icon: 'O', color: 'from-blue-500 to-indigo-600' },
          { label: 'Avg Order Value', value: formatKES(data.summary.avgOrderValue), change: 'Per order', icon: 'A', color: 'from-green-500 to-teal-600' },
          { label: 'Monthly Growth', value: (data.growth || 0) + '%', change: 'vs last month', icon: 'G', color: data.growth >= 0 ? 'from-green-500 to-emerald-600' : 'from-red-500 to-rose-600' },
        ].map((kpi, i) => (
          <div key={i} className={'bg-gradient-to-br ' + kpi.color + ' rounded-3xl p-6 text-white shadow-xl relative overflow-hidden'}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <p className="text-white/80 text-sm font-medium">{kpi.label}</p>
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold">{kpi.icon}</div>
              </div>
              <p className="text-3xl font-bold">{kpi.value}</p>
              <p className="text-white/60 text-sm mt-1">{kpi.change}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="bg-white rounded-3xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Revenue Trend (30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data.dailySales}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickFormatter={d => d?.slice(5)} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => (v / 1000) + 'k'} />
              <Tooltip formatter={(v) => ['KES ' + v.toLocaleString(), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={3} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Sales by Category */}
        <div className="bg-white rounded-3xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.salesByCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => (v / 1000) + 'k'} />
              <Tooltip formatter={(v) => ['KES ' + v.toLocaleString(), 'Revenue']} />
              <Bar dataKey="revenue" radius={[10, 10, 0, 0]}>
                {data.salesByCategory?.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-3xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Top Selling Products</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.topProducts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
              <Tooltip formatter={(v) => [v, 'Units Sold']} />
              <Bar dataKey="total_sold" radius={[0, 10, 10, 0]} fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-3xl shadow-sm border p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Payment Methods</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={data.paymentBreakdown} dataKey="total" nameKey="payment_method" cx="50%" cy="50%" outerRadius={100} label={({ payment_method, percent }) => payment_method + ' ' + (percent * 100).toFixed(0) + '%'}>
                {data.paymentBreakdown?.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => ['KES ' + v.toLocaleString(), '']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Store Performance */}
      <div className="bg-white rounded-3xl shadow-sm border p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Store Performance</h3>
        <div className="space-y-4">
          {data.salesByStore?.map((store, i) => (
            <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold shadow-lg">{store.name[0]}</div>
              <div className="flex-1">
                <p className="font-bold text-gray-800">{store.name}</p>
                <p className="text-sm text-gray-500">{store.orders} orders</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-amber-700">{formatKES(store.revenue)}</p>
                <div className="w-32 h-2 bg-gray-200 rounded-full mt-1">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: (store.revenue / data.salesByStore[0].revenue * 100) + '%' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}




