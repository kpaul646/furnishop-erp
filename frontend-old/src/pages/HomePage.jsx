import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFeatured, getCategories } from '../services/api';
import BackButton from '../components/BackButton';
import ProductCard from '../components/ProductCard';
import HeroSlider from '../components/HeroSlider';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    getFeatured().then(res => setFeatured(res.data.products || [])).catch(() => {});
    getCategories().then(res => setCategories(res.data.categories || [])).catch(() => {});
    
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="overflow-hidden">
      <HeroSlider />

      {/* Trust Bar */}
      <div className="bg-white border-b py-6">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: 'S', title: 'Free Delivery', desc: 'Nairobi & environs' },
            { icon: 'S', title: '2 Year Warranty', desc: 'On all furniture' },
            { icon: 'S', title: 'Easy Returns', desc: '7-day return policy' },
            { icon: 'S', title: 'Secure Payment', desc: 'M-Pesa, Card, Cash' },
          ].map((item, i) => (
            <div key={i} className="group">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center text-2xl font-bold text-amber-700 group-hover:scale-110 transition-transform shadow-lg">
                {item.icon}
              </div>
              <p className="font-bold text-gray-800 mt-3">{item.title}</p>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Categories with Parallax */}
      <section className="py-20 bg-gradient-to-b from-white to-amber-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-amber-600 font-semibold uppercase tracking-widest text-sm">Browse Categories</p>
            <h2 className="text-5xl font-bold text-gray-900 mt-3 mb-4">Find Your Perfect Style</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">Explore our carefully curated collections designed to transform every room in your home.</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat, i) => {
              const icons = ['S', 'S', 'S', 'S'];
              const gradients = [
                'from-amber-400 to-orange-500',
                'from-blue-400 to-indigo-500',
                'from-green-400 to-teal-500',
                'from-purple-400 to-pink-500',
              ];
              return (
                <Link key={cat.id} to={'/products?category=' + cat.id}
                  className="group relative bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 overflow-hidden"
                  style={{ animationDelay: i * 0.1 + 's' }}>
                  <div className={'absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ' + gradients[i % 4]} />
                  <div className={'w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ' + gradients[i % 4] + ' flex items-center justify-center text-3xl font-bold text-white shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500'}>
                    {icons[i]}
                  </div>
                  <h3 className="text-center font-bold text-gray-800 mt-5 text-lg">{cat.name}</h3>
                  <p className="text-center text-sm text-gray-500 mt-2">{cat.productCount} products</p>
                  <div className="mt-4 text-center">
                    <span className="text-amber-600 text-sm font-medium group-hover:underline">Shop Now →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-amber-600 font-semibold uppercase tracking-widest text-sm">Handpicked For You</p>
              <h2 className="text-5xl font-bold text-gray-900 mt-3">Featured Products</h2>
            </div>
            <Link to="/products" className="hidden md:flex items-center gap-2 text-amber-700 font-semibold hover:text-amber-800 transition group">
              View All <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {featured.map((product, i) => (
              <div key={product.id} className="animate-fadeIn" style={{ animationDelay: i * 0.15 + 's' }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12 md:hidden">
            <Link to="/products" className="inline-block bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold hover:bg-amber-800 transition">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-700 to-amber-900" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1920&q=80)', backgroundSize: 'cover', backgroundPosition: 'center', transform: 'translateY(' + scrollY * 0.3 + 'px)' }} />
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-5xl font-bold text-white mb-4">Ready to Transform Your Space?</h2>
          <p className="text-xl text-amber-200 mb-8 max-w-2xl mx-auto">Join thousands of happy customers who found their perfect furniture at FurniShop.</p>
          <div className="flex gap-4 justify-center">
            <Link to="/products" className="bg-white text-amber-700 px-8 py-4 rounded-xl font-bold text-lg hover:bg-amber-50 transition shadow-2xl transform hover:scale-105">
              Shop Now
            </Link>
            <Link to="/register" className="border-2 border-white text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition">
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

