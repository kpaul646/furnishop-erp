import { useState, useRef, useEffect } from 'react';
import { Plus, Package, ShoppingCart, Users, DollarSign, TrendingUp, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function QuickActions() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const actions = [
    { label: 'New Product', icon: Package, path: '/admin/products', color: 'text-blue-600' },
    { label: 'New Order', icon: ShoppingCart, path: '/admin/orders', color: 'text-green-600' },
    { label: 'New Customer', icon: Users, path: '/admin/sales/customers', color: 'text-purple-600' },
    { label: 'Record Payment', icon: DollarSign, path: '/admin/finance/accounts-receivable', color: 'text-orange-600' },
    { label: 'New Lead', icon: TrendingUp, path: '/admin/sales/leads', color: 'text-red-600' },
  ];

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-gradient flex items-center gap-2 px-4 py-2 text-sm"
      >
        <Plus size={16} />
        Quick Actions
        <ChevronDown size={14} className={'transition-transform ' + (isOpen ? 'rotate-180' : '')} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-[250px] bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 modal-animation">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={() => {
                  setIsOpen(false);
                  navigate(action.path);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition text-left"
              >
                <Icon size={18} className={action.color} />
                <span className="text-sm font-medium text-slate-700">{action.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
