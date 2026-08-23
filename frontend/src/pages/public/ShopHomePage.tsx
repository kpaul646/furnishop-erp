import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import HeroSlider from '../../components/HeroSlider';
import ProductCard from '../../components/ProductCard';
import PromoSection from '../../components/PromoSection';
import { ArrowRight, Truck, Shield, RotateCcw, Headphones, Sparkles, Star } from 'lucide-react';

export default function ShopHomePage() {
  const { data: featured } = useQuery({
    queryKey: ['featured'],
    queryFn: async () => { const res = await api.get('/public/featured'); return res.data.products || []; },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => { const res = await api.get('/public/categories'); return res.data.categories || []; },
  });

  const { data: allProducts } = useQuery({
    queryKey: ['all-products'],
    queryFn: async () => { const res = await api.get('/public/products', { params: { limit: 8 } }); return res.data.products || []; },
  });

  return (
    <div>
      <HeroSlider />

      {/* Trust Bar */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Truck, title: 'Free Delivery', desc: 'Nairobi & Environs' },
            { icon: Shield, title: '2 Year Warranty', desc: 'On All Furniture' },
            { icon: RotateCcw, title: 'Easy Returns', desc: '7 Day Policy' },
            { icon: Headphones, title: '24/7 Support', desc: '0704126759' },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="flex items-center gap-3 p-3">
                <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
                  <Icon size={22} className="text-amber-700" />
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-800">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Categories */}
      {categories?.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-10">
              <span className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-bold mb-3">
                <Sparkles size={14} /> Browse Categories
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">Shop by Category</h2>
              <p className="text-gray-500 mt-2">Find exactly what you need for every room</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((cat: any, i: number) => (
                <Link key={cat.id} to={'/shop/products?category=' + cat.id}
                  className="group bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100 hover:shadow-xl hover:border-amber-200 transition-all duration-300"
                  style={{ animationDelay: i * 0.1 + 's' }}>
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center text-2xl font-black text-amber-700 mb-4 group-hover:scale-110 transition-transform">
                    {cat.name[0]}
                  </div>
                  <h3 className="font-bold text-gray-800">{cat.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{cat.productCount || 0} Products</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Promotions */}
      <PromoSection />

      {/* Featured Products */}
      {featured?.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-1.5 rounded-full text-sm font-bold mb-3">
                  <Star size={14} /> Featured
                </span>
                <h2 className="text-3xl md:text-4xl font-black text-gray-900">Best Sellers</h2>
                <p className="text-gray-500 mt-2">Our customers' favorites</p>
              </div>
              <Link to="/shop/products" className="hidden md:flex items-center gap-2 text-amber-700 font-bold hover:text-amber-800 group">
                View All <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.slice(0, 4).map((product: any, i: number) => (
                <div key={product.id} className="animate-fadeInUp" style={{ animationDelay: i * 0.1 + 's' }}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Products Grid */}
      {allProducts?.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">Our Collection</h2>
              <p className="text-gray-500 mt-2">Discover our full range of furniture</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {allProducts.slice(0, 8).map((product: any, i: number) => (
                <div key={product.id} className="animate-fadeInUp" style={{ animationDelay: i * 0.05 + 's' }}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/shop/products" className="inline-flex items-center gap-2 bg-amber-700 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-amber-800 transition shadow-lg hover:shadow-xl">
                View All Products <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-amber-700 to-amber-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-black mb-4">Ready to Transform Your Space?</h2>
          <p className="text-amber-200 text-lg mb-8 max-w-2xl mx-auto">Join thousands of happy customers who found their perfect furniture at FurniShop.</p>
          <div className="flex gap-4 justify-center">
            <Link to="/shop/products" className="bg-white text-amber-700 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-amber-50 transition shadow-xl">
              Shop Now
            </Link>
            <Link to="/register" className="border-2 border-white text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white/10 transition">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

