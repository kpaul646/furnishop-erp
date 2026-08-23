import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ShoppingCart, TrendingUp, ArrowLeftRight, Store, Megaphone,
  DollarSign, BookOpen, FileText, Scale, Wallet, PiggyBank, Receipt, Landmark,
  Users, Briefcase, UserPlus, CalendarClock, CalendarOff, Banknote, FileCheck,
  Headphones, BookMarked, ShieldCheck,
  Factory, ClipboardList, Building2,
  Truck, CalendarDays, HardHat,
  FolderKanban, ListTodo, Timer,
  BarChart3, Gauge, FileBarChart,
  Settings, MessageSquare, ChevronDown, ChevronRight, X, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { useState, useEffect } from 'react';
import Logo from './Logo';

const sidebarGroups = [
  {
    title: 'Dashboard',
    icon: LayoutDashboard,
    items: [
      { path: '/admin', label: 'Overview', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Operations',
    icon: Package,
    items: [
      { path: '/admin/pos', label: 'POS Terminal', icon: ShoppingCart },
      { path: '/admin/products', label: 'Products & Inventory', icon: Package },
      { path: '/admin/orders', label: 'Orders', icon: TrendingUp },
      { path: '/admin/transfers', label: 'Stock Transfers', icon: ArrowLeftRight },
      { path: '/admin/stores', label: 'Stores & Warehouses', icon: Store },
      { path: '/admin/adverts', label: 'Adverts & Promotions', icon: Megaphone },
    ],
  },
  {
    title: 'Finance',
    icon: DollarSign,
    items: [
      { path: '/admin/finance/general-ledger', label: 'General Ledger', icon: BookOpen },
      { path: '/admin/finance/chart-of-accounts', label: 'Chart of Accounts', icon: FileText },
      { path: '/admin/finance/trial-balance', label: 'Trial Balance', icon: Scale },
      { path: '/admin/finance/accounts-payable', label: 'Accounts Payable', icon: Wallet },
      { path: '/admin/finance/accounts-receivable', label: 'Accounts Receivable', icon: PiggyBank },
      { path: '/admin/finance/fixed-assets', label: 'Fixed Assets', icon: Landmark },
      { path: '/admin/finance/cash-management', label: 'Cash & Bank', icon: Banknote },
      { path: '/admin/finance/budgeting', label: 'Budgeting', icon: Receipt },
      { path: '/admin/finance/tax-management', label: 'Tax Management', icon: FileCheck },
    ],
  },
  {
    title: 'Human Resources',
    icon: Users,
    items: [
      { path: '/admin/hr/employees', label: 'Employees', icon: Users },
      { path: '/admin/hr/positions', label: 'Positions', icon: Briefcase },
      { path: '/admin/hr/attendance', label: 'Attendance', icon: CalendarClock },
      { path: '/admin/hr/leave-management', label: 'Leave Management', icon: CalendarOff },
      { path: '/admin/hr/payroll', label: 'Payroll', icon: Banknote },
      { path: '/admin/hr/payslips', label: 'Payslips', icon: FileCheck },
    ],
  },
  {
    title: 'Sales & CRM',
    icon: Briefcase,
    items: [
      { path: '/admin/sales/leads', label: 'Leads', icon: UserPlus },
      { path: '/admin/sales/opportunities', label: 'Opportunities', icon: TrendingUp },
      { path: '/admin/sales/customers', label: 'Customers', icon: Users },
      { path: '/admin/sales/price-lists', label: 'Price Lists', icon: DollarSign },
      { path: '/admin/sales/campaigns', label: 'Campaigns', icon: Megaphone },
      { path: '/admin/sales/commissions', label: 'Commissions', icon: Banknote },
    ],
  },
  {
    title: 'Customer Service',
    icon: Headphones,
    items: [
      { path: '/admin/service/cases', label: 'Support Cases', icon: Headphones },
      { path: '/admin/service/knowledge-base', label: 'Knowledge Base', icon: BookMarked },
      { path: '/admin/service/warranty-claims', label: 'Warranty Claims', icon: ShieldCheck },
    ],
  },
  {
    title: 'Manufacturing',
    icon: Factory,
    items: [
      { path: '/admin/manufacturing/bom', label: 'Bills of Materials', icon: ClipboardList },
      { path: '/admin/manufacturing/production-orders', label: 'Production Orders', icon: Factory },
      { path: '/admin/manufacturing/work-centers', label: 'Work Centers', icon: Building2 },
    ],
  },
  {
    title: 'Field Service',
    icon: Truck,
    items: [
      { path: '/admin/field-service/work-orders', label: 'Work Orders', icon: Truck },
      { path: '/admin/field-service/scheduling', label: 'Scheduling', icon: CalendarDays },
      { path: '/admin/field-service/technicians', label: 'Technicians', icon: HardHat },
    ],
  },
  {
    title: 'Projects',
    icon: FolderKanban,
    items: [
      { path: '/admin/projects/all-projects', label: 'All Projects', icon: FolderKanban },
      { path: '/admin/projects/tasks', label: 'Tasks', icon: ListTodo },
      { path: '/admin/projects/timesheets', label: 'Timesheets', icon: Timer },
    ],
  },
  {
    title: 'Analytics',
    icon: BarChart3,
    items: [
      { path: '/admin/analytics', label: 'Analytics Dashboard', icon: BarChart3 },
      { path: '/admin/bi/dashboards', label: 'BI Dashboards', icon: Gauge },
      { path: '/admin/bi/kpi-monitor', label: 'KPI Monitor', icon: FileBarChart },
    ],
  },
  {
    title: 'Administration',
    icon: Settings,
    items: [
      { path: '/admin/profile', label: 'My Profile', icon: Users },
      { path: '/admin/users', label: 'Users & Roles', icon: Users },
      { path: '/admin/messages', label: 'Messages', icon: MessageSquare },
      { path: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function PremiumSidebar({ isOpen, onClose, onToggleCollapse, isCollapsed }: any) {
  const location = useLocation();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    sidebarGroups.forEach(group => {
      const hasActive = group.items.some(item => item.path === location.pathname);
      if (hasActive) {
        setCollapsedGroups(prev => ({ ...prev, [group.title]: false }));
      }
    });
  }, [location.pathname]);

  const toggleGroup = (title: string) => {
    setCollapsedGroups(prev => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <aside className="premium-sidebar h-screen overflow-y-auto flex flex-col">
      {/* Logo + Menu Button */}
      <div className="p-4 border-b border-white/10 flex items-center gap-2 shrink-0">
        <div className="flex-1 min-w-0">
          <Logo size="sm" white={true} />
          <p className="text-[9px] text-slate-400 mt-0.5 font-medium tracking-wider uppercase truncate">Enterprise ERP</p>
        </div>
        {/* Menu Button INSIDE sidebar */}
        <button
          onClick={onToggleCollapse || onClose}
          className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition shrink-0"
          title={isCollapsed ? 'Expand Menu' : 'Collapse Menu'}
        >
          {isCollapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>
        {onClose && (
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 shrink-0">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {sidebarGroups.map((group) => {
          const GroupIcon = group.icon;
          const isGroupActive = group.items.some(item => location.pathname === item.path);
          const isGroupCollapsed = collapsedGroups[group.title];

          return (
            <div key={group.title} className="mb-0.5">
              <button
                onClick={() => toggleGroup(group.title)}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all duration-200 hover:bg-white/5"
              >
                <div className={'p-1.5 rounded-md transition-all duration-200 ' + (isGroupActive ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400')}>
                  <GroupIcon size={15} />
                </div>
                <span className="text-[13px] font-semibold text-slate-200 flex-1">{group.title}</span>
                {isGroupCollapsed ? (
                  <ChevronRight size={14} className="text-slate-500" />
                ) : (
                  <ChevronDown size={14} className="text-slate-500" />
                )}
              </button>

              <div className={'overflow-hidden transition-all duration-300 ' + (isGroupCollapsed ? 'max-h-0' : 'max-h-[1000px]')}>
                {group.items.map((item) => {
                  const ItemIcon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={'flex items-center gap-2.5 px-4 py-2 ml-3 mr-2 text-[13px] transition-all duration-200 rounded-lg my-0.5 border-l-2 ' + (isActive ? 'bg-gradient-to-r from-blue-500/20 to-transparent border-blue-500 text-blue-400 font-medium' : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5')}
                    >
                      <ItemIcon size={13} className={isActive ? 'text-blue-400' : ''} />
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-slate-400 font-medium">System Online</span>
        </div>
      </div>
    </aside>
  );
}
