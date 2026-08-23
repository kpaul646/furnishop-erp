import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Download, FileText, TrendingUp, DollarSign, Package, Users, Calendar } from 'lucide-react';
import { exportToCSV, exportToPDF } from '../../utils/exportUtils';

export default function AdvancedReportsPage() {
  const [reportType, setReportType] = useState('sales');
  const [dateRange, setDateRange] = useState('30d');

  const { data: reportData } = useQuery({
    queryKey: ['reports', reportType, dateRange],
    queryFn: async () => {
      const [orders, products, customers] = await Promise.all([
        api.get('/orders'),
        api.get('/products'),
        api.get('/admin/users'),
      ]);
      
      const ordersList = orders.data.data?.orders || orders.data.orders || [];
      const productsList = products.data.data?.products || products.data.products || [];
      const customersList = customers.data.data?.users || [];
      
      // Filter by date range
      const now = new Date();
      const daysAgo = parseInt(dateRange.replace('d', ''));
      const cutoffDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      const filteredOrders = ordersList.filter((o: any) => new Date(o.created_at) >= cutoffDate);
      
      const totalRevenue = filteredOrders.reduce((s: number, o: any) => s + parseFloat(o.total || 0), 0);
      const totalOrders = filteredOrders.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      // Sales by category
      const categorySales: any = {};
      productsList.forEach((p: any) => {
        const category = p.category || 'Uncategorized';
        categorySales[category] = (categorySales[category] || 0) + (parseFloat(p.price) * parseInt(p.quantity || 0));
      });
      
      return {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        totalProducts: productsList.length,
        totalCustomers: customersList.length,
        categorySales,
        filteredOrders,
      };
    }
  });

  const reportTypes = [
    { id: 'sales', label: 'Sales Report', icon: TrendingUp },
    { id: 'inventory', label: 'Inventory Report', icon: Package },
    { id: 'customers', label: 'Customer Report', icon: Users },
    { id: 'financial', label: 'Financial Report', icon: DollarSign },
  ];

  const handleExport = (format: string) => {
    const data = reportData?.filteredOrders || [];
    if (format === 'csv') {
      exportToCSV('sales-report', [
        { key: 'order_number', label: 'Order No' },
        { key: 'total', label: 'Total' },
        { key: 'status', label: 'Status' },
        { key: 'created_at', label: 'Date' },
      ], data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Advanced Reports
          </h1>
          <p className="text-slate-600 mt-1">Generate detailed business reports</p>
        </div>
        <div className="flex gap-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="365d">Last Year</option>
          </select>
          <button onClick={() => handleExport('csv')} className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">
            <Download size={16} /> Export CSV
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">
            <FileText size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="grid grid-cols-4 gap-4">
        {reportTypes.map((type) => {
          const Icon = type.icon;
          return (
            <button
              key={type.id}
              onClick={() => setReportType(type.id)}
              className={'glass-card p-4 text-left transition ' + (reportType === type.id ? 'border-2 border-blue-500' : 'hover:scale-105')}
            >
              <Icon size={20} className="text-blue-600 mb-2" />
              <p className="font-bold text-slate-800">{type.label}</p>
            </button>
          );
        })}
      </div>

      {/* Report Summary */}
      <div className="grid grid-cols-4 gap-6">
        <div className="glass-card p-6">
          <p className="text-sm text-slate-600">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600">KES {(reportData?.totalRevenue || 0).toLocaleString()}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-600">Total Orders</p>
          <p className="text-2xl font-bold text-blue-600">{reportData?.totalOrders || 0}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-600">Avg Order Value</p>
          <p className="text-2xl font-bold text-purple-600">KES {(reportData?.avgOrderValue || 0).toFixed(0)}</p>
        </div>
        <div className="glass-card p-6">
          <p className="text-sm text-slate-600">Total Customers</p>
          <p className="text-2xl font-bold text-orange-600">{reportData?.totalCustomers || 0}</p>
        </div>
      </div>

      {/* Category Sales */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-slate-800 mb-4">Sales by Category</h3>
        <div className="space-y-3">
          {Object.entries(reportData?.categorySales || {}).map(([category, value]: any) => (
            <div key={category} className="flex items-center gap-4">
              <span className="text-sm font-semibold text-slate-700 w-40">{category}</span>
              <div className="flex-1 bg-slate-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-full h-2"
                  style={{ width: ((value / (reportData?.totalRevenue || 1)) * 100) + '%' }}
                />
              </div>
              <span className="text-sm font-bold text-slate-800">KES {value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
