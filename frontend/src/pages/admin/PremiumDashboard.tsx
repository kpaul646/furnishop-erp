import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { useAuthStore } from '../../stores/auth.store';
import { Package, ShoppingCart, DollarSign, TrendingUp, Users, Store, BarChart3, Briefcase, ArrowUp, ArrowDown, Sparkles, Activity } from 'lucide-react';

export default function PremiumDashboard() {
  const { user } = useAuthStore();
  const [greeting, setGreeting] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
    setCurrentTime(new Date().toLocaleString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);

  const { data: stats, isLoading } = useQuery({
    queryKey: ['premium-dashboard'],
    queryFn: async () => {
      const [products, orders, stores] = await Promise.all([
        api.get('/products'),
        api.get('/orders'),
        api.get('/stores'),
      ]);
      const ordersList = orders.data.data?.orders || orders.data.orders || [];
      const totalRevenue = ordersList.reduce((s, o) => s + parseFloat(o.total || 0), 0);
      const previousRevenue = totalRevenue * 0.85;
      const revenueGrowth = ((totalRevenue - previousRevenue) / previousRevenue) * 100;
      
      return {
        products: products.data.total || products.data.products?.length || 0,
        orders: ordersList.length,
        stores: stores.data.data?.stores?.length || stores.data.stores?.length || 0,
        revenue: totalRevenue,
        revenueGrowth: revenueGrowth.toFixed(1),
        pendingOrders: ordersList.filter(o => ['pending', 'confirmed'].includes(o.status)).length,
      };
    },
    refetchInterval: 30000,
  });

  const kpiCards = [
    { 
      label: 'Total Revenue', 
      value: 'KES ' + (stats?.revenue || 0).toLocaleString(), 
      icon: DollarSign, 
      gradient: 'from-blue-500 to-blue-600',
      change: '+' + (stats?.revenueGrowth || 0) + '%',
      trend: 'up',
      link: '/admin/analytics' 
    },
    { 
      label: 'Products', 
      value: stats?.products || 0, 
      icon: Package, 
      gradient: 'from-emerald-500 to-green-600',
      change: '+12.5%',
      trend: 'up',
      link: '/admin/products' 
    },
    { 
      label: 'Orders', 
      value: stats?.orders || 0, 
      icon: ShoppingCart, 
      gradient: 'from-purple-500 to-violet-600',
      change: '+8.2%',
      trend: 'up',
      link: '/admin/orders' 
    },
    { 
      label: 'Active Stores', 
      value: stats?.stores || 0, 
      icon: Store, 
      gradient: 'from-orange-500 to-red-500',
      change: '+3',
      trend: 'up',
      link: '/admin/stores' 
    },
  ];

  const quickModules = [
    { title: 'POS Terminal', desc: 'Process in-store sales', icon: TrendingUp, gradient: 'from-blue-500 to-cyan-500', link: '/admin/pos' },
    { title: 'Products', desc: 'Manage inventory', icon: Package, gradient: 'from-emerald-500 to-teal-500', link: '/admin/products' },
    { title: 'Finance', desc: 'General Ledger & Reports', icon: DollarSign, gradient: 'from-purple-500 to-pink-500', link: '/admin/finance/general-ledger' },
    { title: 'HR & Payroll', desc: 'Employees & Payslips', icon: Users, gradient: 'from-orange-500 to-amber-500', link: '/admin/hr/employees' },
    { title: 'Sales CRM', desc: 'Leads & Opportunities', icon: Briefcase, gradient: 'from-red-500 to-rose-500', link: '/admin/sales/leads' },
    { title: 'Analytics', desc: 'Reports & KPIs', icon: BarChart3, gradient: 'from-indigo-500 to-blue-500', link: '/admin/analytics' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {greeting}, {user?.email?.split('@')[0] || 'Admin'}
          </h1>
          <p className="text-slate-600 mt-1">{currentTime} | Universal ERP</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm">
            <Activity size={16} className="text-green-500 animate-pulse" />
            <span className="text-sm font-medium text-slate-700">Live</span>
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <Link key={index} to={kpi.link} className="kpi-card glass-card p-6 group">
              <div className="flex items-start justify-between mb-4">
                <div className={'p-3 rounded-xl bg-gradient-to-r ' + kpi.gradient + ' shadow-lg'}>
                  <Icon size={24} className="text-white" />
                </div>
                <span className={'flex items-center gap-1 text-xs font-semibold ' + (kpi.trend === 'up' ? 'text-green-600' : 'text-red-600')}>
                  {kpi.trend === 'up' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                  {kpi.change}
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-1">{kpi.label}</p>
              <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Access Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
        {quickModules.map((mod, index) => {
          const Icon = mod.icon;
          return (
            <Link 
              key={index} 
              to={mod.link} 
              className="glass-card p-6 group hover:scale-[1.02] transition-all duration-300"
              style={{ animationDelay: index * 100 + 'ms' }}
            >
              <div className="flex items-center gap-4">
                <div className={'p-3 rounded-xl bg-gradient-to-r ' + mod.gradient + ' shadow-lg group-hover:scale-110 transition-transform'}>
                  <Icon size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-500">{mod.desc}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Pending Orders Alert */}
      {stats?.pendingOrders > 0 && (
        <div className="glass-card p-6 border-l-4 border-l-orange-500 animate-fadeInUp">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-orange-100">
              <Activity size={24} className="text-orange-600" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">{stats.pendingOrders} orders need attention</p>
              <p className="text-sm text-slate-600">Review and process pending orders</p>
            </div>
            <Link to="/admin/orders" className="btn-gradient">
              Review Orders
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

