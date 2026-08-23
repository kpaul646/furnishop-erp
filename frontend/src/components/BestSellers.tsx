import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Trophy, ArrowRight } from 'lucide-react';

export default function BestSellers() {
  const { data: products } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const res = await api.get('/public/featured');
      return res.data.products || res.data.data?.products || [];
    },
  });

  return (
    <div className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-full text-sm font-bold mb-4">
            <Trophy size={16} /> Most Popular
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900">Best Sellers</h2>
          <p className="text-gray-500 mt-3 text-lg">Our customers' favorites</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {products?.slice(0, 3).map((product: any, i: number) => (
            <Link key={product.id} to={'/shop/products/' + product.slug}
              className="group relative bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
              <div className="h-80 bg-gray-100 flex items-center justify-center relative overflow-hidden">
                {product.images?.[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <span className="text-8xl text-gray-300">S</span>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy size={16} className="text-amber-400" />
                    <span className="text-amber-400 font-bold text-sm">#{i + 1} Best Seller</span>
                  </div>
                  <h3 className="text-2xl font-black">{product.name}</h3>
                  <p className="text-3xl font-black text-amber-400 mt-2">KES {parseFloat(product.selling_price).toLocaleString()}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
