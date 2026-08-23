import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Package, Search } from 'lucide-react';

export default function ShopProductsPage() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);

  const { data } = useQuery({
    queryKey: ['public-products', search, categoryId, page],
    queryFn: async () => {
      const res = await api.get('/public/products', { params: { search, categoryId, page, limit: 12 } });
      return res.data;
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await api.get('/public/categories');
      return res.data.categories || res.data.data?.categories || [];
    },
  });

  const products = data?.products || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 12);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Our Products</h1>
      
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search furniture..." className="w-full pl-10 pr-4 py-3 border rounded-xl" />
        </div>
        <select value={categoryId} onChange={e => { setCategoryId(e.target.value); setPage(1); }} className="border rounded-xl px-4 py-3">
          <option value="">All Categories</option>
          {Array.isArray(categories) && categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product: any) => (
          <Link key={product.id} to={'/shop/products/' + product.slug} className="bg-white rounded-2xl shadow-sm border overflow-hidden hover:shadow-lg transition group">
            <div className="h-48 bg-gray-100 flex items-center justify-center relative">
              {product.images?.[0] ? <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" /> : <Package size={48} className="text-gray-300" />}
              {!product.inStock && <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">Sold Out</div>}
            </div>
            <div className="p-4">
              <h3 className="font-bold text-gray-800 truncate">{product.name}</h3>
              <p className="text-xs text-gray-400">{product.sku}</p>
              <p className="text-amber-700 font-bold text-lg mt-1">KES {parseFloat(product.selling_price).toLocaleString()}</p>
            </div>
          </Link>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)} className={'w-10 h-10 rounded-xl ' + (page === i + 1 ? 'bg-amber-700 text-white' : 'bg-white border')}>{i + 1}</button>
          ))}
        </div>
      )}
    </div>
  );
}
