import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function NewArrivals() {
  const { data: products } = useQuery({
    queryKey: ['new-arrivals'],
    queryFn: async () => {
      const res = await api.get('/public/products', { params: { limit: 8, sort: 'newest' } });
      return res.data.products || res.data.data?.products || [];
    },
  });

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-full text-sm font-bold mb-4">
            <Sparkles size={16} /> Fresh Stock
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900">New Arrivals</h2>
          <p className="text-gray-500 mt-3 text-lg">Just landed — be the first to own these pieces</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products?.slice(0, 4).map((product: any, i: number) => (
            <Link key={product.id} to={'/shop/products/' + product.slug}
              className="group relative bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
              style={{ animationDelay: i * 0.1 + 's' }}>
              <div className="h-64 bg-gray-100 flex items-center justify-center relative overflow-hidden">
                {product.images?.[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <span className="text-6xl text-gray-300">S</span>
                )}
                <div className="absolute top-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">NEW</div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-800 truncate">{product.name}</h3>
                <p className="text-amber-700 font-bold text-lg mt-1">KES {parseFloat(product.selling_price).toLocaleString()}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link to="/shop/products" className="inline-flex items-center gap-2 bg-amber-700 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-amber-800 transition shadow-xl">
            View All Products <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
}
