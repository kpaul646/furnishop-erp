import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Package, ShoppingCart, Store, Users, Settings, BarChart3, CreditCard, ArrowLeftRight, Megaphone } from 'lucide-react';
import api from '../services/api';

const commands = [
  { category: 'Navigation', items: [
    { label: 'Dashboard', path: '/admin', icon: BarChart3, shortcut: 'D' },
    { label: 'Products', path: '/admin/products', icon: Package, shortcut: 'P' },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingCart, shortcut: 'O' },
    { label: 'POS Terminal', path: '/admin/pos', icon: CreditCard, shortcut: 'S' },
    { label: 'Transfers', path: '/admin/transfers', icon: ArrowLeftRight, shortcut: 'T' },
    { label: 'Adverts', path: '/admin/adverts', icon: Megaphone, shortcut: 'A' },
    { label: 'Analytics', path: '/admin/analytics', icon: BarChart3, shortcut: 'R' },
    { label: 'Users', path: '/admin/users', icon: Users, shortcut: 'U' },
    { label: 'Stores', path: '/admin/stores', icon: Store, shortcut: 'V' },
    { label: 'Settings', path: '/admin/settings', icon: Settings, shortcut: 'E' },
  ]}
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(true);
        setQuery('');
        setSelectedIndex(0);
      }
      if (e.key === 'Escape') setOpen(false);
      
      if (open) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, allItems.length - 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
        if (e.key === 'Enter' && allItems[selectedIndex]) {
          e.preventDefault();
          handleSelect(allItems[selectedIndex]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, selectedIndex]);

  useEffect(() => {
    if (query.length < 1) {
      setResults([]);
      setSelectedIndex(0);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/products', { params: { search: query, limit: 5 } });
        const products = (res.data.products || []).map((p: any) => ({
          label: p.name, sub: 'KES ' + parseFloat(p.selling_price).toLocaleString(), path: '/admin/products', icon: Package, type: 'product'
        }));
        setResults(products);
        setSelectedIndex(0);
      } catch { setResults([]); }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const filteredCommands = commands.map(cat => ({
    ...cat,
    items: cat.items.filter(item => item.label.toLowerCase().includes(query.toLowerCase()))
  })).filter(cat => cat.items.length > 0);

  const allItems = query.length > 0 ? [...filteredCommands.flatMap(c => c.items), ...results] : commands.flatMap(c => c.items);

  const handleSelect = (item: any) => {
    if (item.path) navigate(item.path);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[200] flex items-start justify-center pt-[15vh]" onClick={() => setOpen(false)}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-scaleIn" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 p-4 border-b">
          <Search size={20} className="text-gray-400" />
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search products, pages, or type a command..."
            className="flex-1 bg-transparent outline-none text-lg" />
          <kbd className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-500 font-mono">ESC</kbd>
        </div>
        
        <div className="max-h-80 overflow-y-auto p-2">
          {allItems.map((item, i) => {
            const Icon = item.icon || Package;
            const isSelected = i === selectedIndex;
            return (
              <button key={i} onClick={() => handleSelect(item)}
                className={'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ' + (isSelected ? 'bg-amber-50 text-amber-700' : 'hover:bg-gray-50 text-gray-700')}>
                <Icon size={18} className={isSelected ? 'text-amber-600' : 'text-gray-400'} />
                <div className="flex-1">
                  <p className="font-bold text-sm">{item.label}</p>
                  {item.sub && <p className="text-xs text-gray-400">{item.sub}</p>}
                </div>
                {item.shortcut && <kbd className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-400 font-mono">{item.shortcut}</kbd>}
                <ArrowRight size={14} className={isSelected ? 'text-amber-600' : 'text-gray-300'} />
              </button>
            );
          })}
          {allItems.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Search size={32} className="mx-auto mb-2" />
              <p className="text-sm">No results found</p>
            </div>
          )}
        </div>
        
        <div className="px-4 py-2 border-t text-xs text-gray-400 flex gap-4">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
