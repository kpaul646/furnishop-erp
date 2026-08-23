import { useState, useEffect, useRef } from 'react';
import { Search, X, Clock } from 'lucide-react';
import api from '../services/api';

export default function PredictiveSearch({ onSelect }: { onSelect: (item: any) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('recent-searches') || '[]');
    setRecent(saved);
  }, []);

  useEffect(() => {
    if (query.length < 2) { setResults([]); return; }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/products', { params: { search: query, limit: 8 } });
        setResults(res.data.products || []);
      } catch { setResults([]); }
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleSelect = (item: any) => {
    const updated = [item, ...recent.filter((r: any) => r.id !== item.id)].slice(0, 5);
    setRecent(updated);
    localStorage.setItem('recent-searches', JSON.stringify(updated));
    setOpen(false);
    setQuery('');
    onSelect(item);
  };

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Search size={18} className="absolute left-3 top-3.5 text-gray-400" />
        <input value={query} onChange={e => { setQuery(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          placeholder="Search products, orders, anything..." className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-amber-500 outline-none" />
      </div>

      {open && (
        <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-2xl border z-50 overflow-hidden">
          {query.length < 2 && recent.length > 0 && (
            <div className="p-3">
              <p className="text-xs text-gray-400 font-bold mb-2 flex items-center gap-1"><Clock size={12} /> Recent</p>
              {recent.map((item: any, i: number) => (
                <button key={i} onClick={() => handleSelect(item)} className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg text-sm">{item.name}</button>
              ))}
            </div>
          )}
          {results.length > 0 && (
            <div className="p-3">
              <p className="text-xs text-gray-400 font-bold mb-2">Results</p>
              {results.map((item: any) => (
                <button key={item.id} onClick={() => handleSelect(item)} className="w-full text-left px-3 py-2 hover:bg-amber-50 rounded-lg text-sm flex justify-between">
                  <span>{item.name}</span>
                  <span className="text-amber-700 font-bold">KES {parseFloat(item.selling_price).toLocaleString()}</span>
                </button>
              ))}
            </div>
          )}
          {query.length >= 2 && results.length === 0 && (
            <div className="p-8 text-center text-gray-400 text-sm">No results for "{query}"</div>
          )}
        </div>
      )}
    </div>
  );
}
