import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { useAuthStore } from '../../stores/auth.store';
import { Package, ShoppingCart, DollarSign, TrendingUp, Users, Store, BarChart3, Briefcase } from 'lucide-react';

export default function DashboardPage() {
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

  const { data: stats } = useQuery({
    queryKey: ['merged-dashboard'],
    queryFn: async () => {
      const [products, orders, stores] = await Promise.all([
        api.get('/products'),
        api.get('/orders'),
        api.get('/stores'),
      ]);
      const ordersList = orders.data.data?.orders || orders.data.orders || [];
      return {
        products: products.data.total || 0,
        orders: ordersList.length,
        stores: stores.data.data?.stores?.length || stores.data.stores?.length || 0,
        revenue: ordersList.reduce((s, o) => s + parseFloat(o.total || 0), 0),
        pendingOrders: ordersList.filter(o => ['pending', 'confirmed'].includes(o.status)).length,
      };
    },
    refetchInterval: 30000,
  });

  const kpiCards = [
    { label: 'Products in Stock', value: stats?.products || 0, icon: Package, color: '#0078D4', link: '/admin/products' },
    { label: 'Total Orders', value: stats?.orders || 0, icon: ShoppingCart, color: '#107C10', link: '/admin/orders' },
    { label: 'Active Stores', value: stats?.stores || 0, icon: Store, color: '#5C2D91', link: '/admin/stores' },
    { label: 'Total Revenue', value: 'KES ' + (stats?.revenue || 0).toLocaleString(), icon: DollarSign, color: '#D13438', link: '/admin/analytics' },
  ];

  const quickModules = [
    { title: 'Products & Inventory', desc: 'Manage furniture catalog and stock', icon: Package, link: '/admin/products', color: '#0078D4' },
    { title: 'POS Terminal', desc: 'Process in-store sales', icon: ShoppingCart, link: '/admin/pos', color: '#107C10' },
    { title: 'Finance', desc: 'General Ledger, AP/AR, Reports', icon: DollarSign, link: '/admin/finance/general-ledger', color: '#D13438' },
    { title: 'HR & Payroll', desc: 'Employees, attendance, payslips', icon: Users, link: '/admin/hr/employees', color: '#5C2D91' },
    { title: 'Sales CRM', desc: 'Leads, opportunities, campaigns', icon: Briefcase, link: '/admin/sales/leads', color: '#FF8C00' },
    { title: 'Analytics & BI', desc: 'Reports, KPIs, dashboards', icon: BarChart3, link: '/admin/analytics', color: '#008272' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#323130]">{greeting}, {user?.email?.split('@')[0] || 'Admin'}</h1>
          <p className="text-[#605E5C] text-sm">{currentTime} | FurniShop ERP + Dynamics 365 Modules</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <Link key={i} to={kpi.link} className="d365-card p-4 hover:shadow-md transition group">
              <div className="flex items-center justify-between mb-2">
                <Icon size={20} style={{ color: kpi.color }} />
                <span className="text-xs text-[#605E5C]">{kpi.label}</span>
              </div>
              <p className="text-2xl font-bold text-[#323130]">{kpi.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Module Navigation */}
      <h2 className="text-lg font-bold text-[#323130] mb-4">Quick Access</h2>
      <div className="grid grid-cols-3 gap-4 mb-6">
        {quickModules.map((mod, i) => {
          const Icon = mod.icon;
          return (
            <Link key={i} to={mod.link} className="d365-card p-5 hover:shadow-lg transition group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: mod.color + '15' }}>
                  <Icon size={18} style={{ color: mod.color }} />
                </div>
                <div>
                  <p className="font-bold text-[#323130] text-sm">{mod.title}</p>
                  <p className="text-xs text-[#605E5C]">{mod.desc}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Pending Orders Alert */}
      {stats?.pendingOrders > 0 && (
        <div className="d365-card p-4 border-l-4 border-[#FFB900] mb-6">
          <p className="font-bold text-[#323130]">⚡ {stats.pendingOrders} orders need attention</p>
          <Link to="/admin/orders" className="text-[#0078D4] text-sm font-semibold hover:underline">Review pending orders →</Link>
        </div>
      )}
    </div>
  );
}

