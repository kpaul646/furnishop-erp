import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, Users, Download, Calendar, Filter } from 'lucide-react';

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('7d');

  const { data: analyticsData } = useQuery({
    queryKey: ['analytics', timeRange],
    queryFn: async () => {
      const [ordersRes, productsRes, customersRes] = await Promise.all([
        api.get('/orders'),
        api.get('/products'),
        api.get('/admin/users'),
      ]);
      
      const orders = ordersRes.data.data?.orders || ordersRes.data.orders || [];
      const products = productsRes.data.data?.products || productsRes.data.products || [];
      const customers = customersRes.data.data?.users || [];
      
      // Calculate metrics
      const totalRevenue = orders.reduce((sum: number, o: any) => sum + parseFloat(o.total || 0), 0);
      const totalOrders = orders.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      const totalProducts = products.length;
      const totalCustomers = customers.length;
      
      // Sales by day (last 7 days)
      const last7Days = [...Array(7)].map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        const dateStr = date.toISOString().split('T')[0];
        const dayOrders = orders.filter((o: any) => {
          const orderDate = new Date(o.created_at).toISOString().split('T')[0];
          return orderDate === dateStr;
        });
        const dayRevenue = dayOrders.reduce((sum: number, o: any) => sum + parseFloat(o.total || 0), 0);
        return {
          date: dateStr,
          label: date.toLocaleDateString('en-KE', { weekday: 'short' }),
          revenue: dayRevenue,
          orders: dayOrders.length,
        };
      });
      
      // Top products
      const productSales: any = {};
      orders.forEach((order: any) => {
        if (order.items) {
          order.items.forEach((item: any) => {
            const productId = item.product_id || item.id;
            if (productId) {
              productSales[productId] = (productSales[productId] || 0) + (item.quantity || 1);
            }
          });
        }
      });
      
      const topProducts = Object.entries(productSales)
        .map(([productId, quantity]) => {
          const product = products.find((p: any) => p.id === productId);
          return {
            name: product?.name || 'Unknown Product',
            quantity,
          };
        })
        .sort((a: any, b: any) => b.quantity - a.quantity)
        .slice(0, 5);
      
      const maxRevenue = Math.max(...last7Days.map((d: any) => d.revenue), 1);
      const maxQuantity = Math.max(...topProducts.map((p: any) => p.quantity), 1);
      
      return {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        totalProducts,
        totalCustomers,
        last7Days,
        topProducts,
        maxRevenue,
        maxQuantity,
      };
    }
  });

  const data = analyticsData || {
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    totalProducts: 0,
    totalCustomers: 0,
    last7Days: [],
    topProducts: [],
    maxRevenue: 1,
    maxQuantity: 1,
  };

  const kpiCards = [
    { label: 'Total Revenue', value: 'KES ' + data.totalRevenue.toLocaleString(), icon: DollarSign, color: 'blue', change: '+15%' },
    { label: 'Total Orders', value: data.totalOrders, icon: ShoppingCart, color: 'green', change: '+8%' },
    { label: 'Avg Order Value', value: 'KES ' + data.avgOrderValue.toFixed(0), icon: TrendingUp, color: 'purple', change: '+5%' },
    { label: 'Total Customers', value: data.totalCustomers, icon: Users, color: 'orange', change: '+12%' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Analytics & Reports
          </h1>
          <p className="text-slate-600 mt-1">Track your business performance</p>
        </div>
        <div className="flex gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 stagger-children">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          const colors: any = {
            blue: 'bg-blue-50 text-blue-600',
            green: 'bg-green-50 text-green-600',
            purple: 'bg-purple-50 text-purple-600',
            orange: 'bg-orange-50 text-orange-600',
          };
          return (
            <div key={index} className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={'p-2 rounded-lg ' + colors[kpi.color]}>
                  <Icon size={20} />
                </div>
                <span className="text-xs font-semibold text-green-600">{kpi.change}</span>
              </div>
              <p className="text-sm text-slate-600 mb-1">{kpi.label}</p>
              <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Sales Chart */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-slate-800 mb-6">Sales Overview (Last 7 Days)</h3>
        <div className="flex items-end gap-4 h-64">
          {data.last7Days.map((day: any, index: number) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col justify-end h-52">
                <div
                  className="w-full bg-gradient-to-t from-blue-500 to-purple-500 rounded-t-lg hover:from-blue-600 hover:to-purple-600 transition-all cursor-pointer"
                  style={{ height: (day.revenue / data.maxRevenue) * 100 + '%' }}
                >
                  <div className="text-xs text-white text-center pt-2 font-semibold opacity-0 hover:opacity-100 transition">
                    KES {day.revenue.toLocaleString()}
                  </div>
                </div>
              </div>
              <span className="text-xs text-slate-600 font-semibold">{day.label}</span>
              <span className="text-xs text-slate-400">{day.orders} orders</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Products */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-slate-800 mb-6">Top Selling Products</h3>
        <div className="space-y-4">
          {data.topProducts.map((product: any, index: number) => (
            <div key={index} className="flex items-center gap-4">
              <span className="text-sm font-bold text-slate-600 w-8">{index + 1}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800 mb-1">{product.name}</p>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-full h-2 transition-all"
                    style={{ width: (product.quantity / data.maxQuantity) * 100 + '%' }}
                  />
                </div>
              </div>
              <span className="text-sm font-bold text-slate-800">{product.quantity} sold</span>
            </div>
          ))}
          {data.topProducts.length === 0 && (
            <p className="text-center text-slate-500 py-8">No sales data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
