import { useState } from 'react';
import { X, Plus, Minus } from 'lucide-react';

export default function CompareBar({ products, onRemove, onClear }: { products: any[]; onRemove: (id: string) => void; onClear: () => void }) {
  if (products.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-2xl z-50 animate-fadeInUp">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4 overflow-x-auto">
        <span className="text-sm font-bold text-gray-700 whitespace-nowrap">Compare ({products.length}/4)</span>
        {products.map((p: any) => (
          <div key={p.id} className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2 whitespace-nowrap">
            <span className="text-sm font-medium">{p.name}</span>
            <button onClick={() => onRemove(p.id)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
          </div>
        ))}
        <button onClick={onClear} className="text-sm text-red-500 hover:text-red-700 ml-auto">Clear All</button>
        {products.length >= 2 && (
          <a href={'/shop/compare?ids=' + products.map(p => p.id).join(',')} className="btn-primary text-sm py-2 px-4 whitespace-nowrap">
            Compare Now
          </a>
        )}
      </div>
    </div>
  );
}
