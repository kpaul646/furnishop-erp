import { Link, useLocation } from 'react-router-dom';
import { DollarSign, Package, Users, Briefcase, Headphones, BarChart3, Settings, ChevronDown, ChevronRight, ShoppingCart, Truck, Factory, Clipboard, Home, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo';

const sidebarGroups = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    items: [
      { path: '/admin', label: 'Overview Dashboard' },
    ],
  },
  {
    title: 'Furniture Operations',
    icon: Package,
    items: [
      { path: '/admin/products', label: 'Products & Inventory' },
      { path: '/admin/orders', label: 'Orders' },
      { path: '/admin/pos', label: 'POS Terminal' },
      { path: '/admin/transfers', label: 'Stock Transfers' },
      { path: '/admin/stores', label: 'Stores & Warehouses' },
      { path: '/admin/adverts', label: 'Adverts & Promotions' },
    ],
  },
  {
    title: 'Finance',
    icon: DollarSign,
    items: [
      { path: '/admin/finance/general-ledger', label: 'General Ledger' },
      { path: '/admin/finance/chart-of-accounts', label: 'Chart of Accounts' },
      { path: '/admin/finance/journal-entries', label: 'Journal Entries' },
      { path: '/admin/finance/trial-balance', label: 'Trial Balance' },
      { path: '/admin/finance/accounts-payable', label: 'Accounts Payable (Suppliers)' },
      { path: '/admin/finance/accounts-receivable', label: 'Accounts Receivable (Customers)' },
      { path: '/admin/finance/fixed-assets', label: 'Fixed Assets' },
      { path: '/admin/finance/cash-management', label: 'Cash & Bank' },
      { path: '/admin/finance/budgeting', label: 'Budgeting' },
      { path: '/admin/finance/tax-management', label: 'Tax Management' },
      { path: '/admin/finance/financial-statements', label: 'Financial Statements' },
    ],
  },
  {
    title: 'Sales & Marketing',
    icon: Briefcase,
    items: [
      { path: '/admin/sales/leads', label: 'Leads' },
      { path: '/admin/sales/opportunities', label: 'Opportunities' },
      { path: '/admin/sales/customers', label: 'Customer CRM' },
      { path: '/admin/sales/price-lists', label: 'Price Lists' },
      { path: '/admin/sales/campaigns', label: 'Marketing Campaigns' },
      { path: '/admin/sales/commissions', label: 'Commissions' },
    ],
  },
  {
    title: 'Human Resources',
    icon: Users,
    items: [
      { path: '/admin/hr/employees', label: 'Employees' },
      { path: '/admin/hr/positions', label: 'Positions' },
      { path: '/admin/hr/attendance', label: 'Attendance' },
      { path: '/admin/hr/leave-management', label: 'Leave Management' },
      { path: '/admin/hr/payroll', label: 'Payroll' },
      { path: '/admin/hr/payslips', label: 'Payslips' },
    ],
  },
  {
    title: 'Customer Service',
    icon: Headphones,
    items: [
      { path: '/admin/service/cases', label: 'Support Cases' },
      { path: '/admin/service/knowledge-base', label: 'Knowledge Base' },
      { path: '/admin/service/warranty-claims', label: 'Warranty Claims' },
    ],
  },
  {
    title: 'Manufacturing',
    icon: Factory,
    items: [
      { path: '/admin/manufacturing/bom', label: 'Bills of Materials' },
      { path: '/admin/manufacturing/production-orders', label: 'Production Orders' },
      { path: '/admin/manufacturing/work-centers', label: 'Work Centers' },
    ],
  },
  {
    title: 'Field Service',
    icon: Truck,
    items: [
      { path: '/admin/field-service/work-orders', label: 'Work Orders' },
      { path: '/admin/field-service/scheduling', label: 'Scheduling & Dispatch' },
      { path: '/admin/field-service/technicians', label: 'Technicians' },
    ],
  },
  {
    title: 'Projects',
    icon: Clipboard,
    items: [
      { path: '/admin/projects/all-projects', label: 'All Projects' },
      { path: '/admin/projects/tasks', label: 'Project Tasks' },
      { path: '/admin/projects/timesheets', label: 'Timesheets' },
    ],
  },
  {
    title: 'Business Intelligence',
    icon: BarChart3,
    items: [
      { path: '/admin/analytics', label: 'Furniture Analytics' },
      { path: '/admin/bi/dashboards', label: 'BI Dashboards' },
      { path: '/admin/bi/kpi-monitor', label: 'KPI Monitor' },
      { path: '/admin/bi/scheduled-reports', label: 'Scheduled Reports' },
    ],
  },
  {
    title: 'Administration',
    icon: Settings,
    items: [
      { path: '/admin/users', label: 'Users & Roles' },
      { path: '/admin/settings', label: 'Settings' },
      { path: '/admin/messages', label: 'Messages' },
    ],
  },
];

export default function D365Sidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleGroup = (title: string) => {
    setCollapsed(prev => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside className="d365-sidebar h-screen sticky top-0 overflow-y-auto">
      <div className="d365-sidebar-header flex items-center gap-2">
        <Logo size="sm" white={true} />
      </div>
      
      {sidebarGroups.map(group => {
        const GroupIcon = group.icon;
        const isGroupActive = group.items.some(item => location.pathname === item.path);
        const isCollapsed = collapsed[group.title];
        
        return (
          <div key={group.title}>
            <button onClick={() => toggleGroup(group.title)}
              className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-[#3A3A3A] transition">
              <GroupIcon size={16} className="text-[#0078D4]" />
              <span className="text-[13px] font-semibold text-white flex-1">{group.title}</span>
              {isCollapsed ? <ChevronRight size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
            </button>
            
            {!isCollapsed && group.items.map(item => (
              <Link key={item.path} to={item.path}
                className={'d365-sidebar-item ' + (location.pathname === item.path ? 'active' : '')}>
                {item.label}
              </Link>
            ))}
          </div>
        );
      })}
    </aside>
  );
}
