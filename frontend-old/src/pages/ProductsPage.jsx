import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts, getCategories } from '../services/api';
import BackButton from '../components/BackButton';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const categoryId = searchParams.get('category') || '';

  useEffect(() => {
    getCategories().then(res => setCategories(res.data.categories || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    getProducts({ categoryId, search, page, limit: 12 })
      .then(res => { setProducts(res.data.products || []); setTotalPages(res.data.totalPages || 1); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [categoryId, search, page]);

  return (
    <div>
      {/* Page Header */}
      <div className="bg-gradient-to-r from-amber-700 to-amber-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-5xl font-bold mb-3">Our Collection</h1>
          <p className="text-amber-200 text-lg">Discover furniture that defines your style</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input
            type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search furniture..." 
            className="flex-1 border-2 border-gray-200 rounded-2xl px-6 py-4 text-lg focus:border-amber-500 outline-none transition" />
          
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { window.location.href = '/products'; }}
              className={'px-6 py-4 rounded-2xl font-medium transition ' + (!categoryId ? 'bg-amber-700 text-white shadow-lg' : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-amber-300')}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => { window.location.href = '/products?category=' + cat.id; }}
                className={'px-6 py-4 rounded-2xl font-medium transition ' + (categoryId === cat.id ? 'bg-amber-700 text-white shadow-lg' : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-amber-300')}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="bg-white rounded-3xl shadow-lg overflow-hidden animate-pulse">
                <div className="h-64 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-5 bg-gray-200 rounded w-2/3" />
                  <div className="h-6 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="text-gray-500 mb-4">{products.length} products found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map(product => <ProductCard key={product.id} product={product} />)}
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-3 mt-12">
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                className={'w-12 h-12 rounded-2xl font-bold text-lg transition ' + (page === i + 1 ? 'bg-amber-700 text-white shadow-lg' : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-amber-300')}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

