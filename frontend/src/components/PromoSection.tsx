import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowRight, Sparkles, Tag } from 'lucide-react';

export default function PromoSection() {
  const { data: promotions } = useQuery({
    queryKey: ['active-promotions'],
    queryFn: async () => {
      const res = await api.get('/adverts/promotions/active');
      return res.data.promotions || res.data.data?.promotions || [];
    },
  });

  const { data: adverts } = useQuery({
    queryKey: ['active-adverts'],
    queryFn: async () => {
      const res = await api.get('/adverts/active');
      return res.data.adverts || res.data.data?.adverts || [];
    },
  });

  const heroAdvert = adverts?.find((a: any) => a.placement === 'homepage_hero');

  return (
    <div>
      {/* Hero Banner Advert */}
      {heroAdvert && (
        <div className="relative bg-gradient-to-r from-amber-600 to-amber-800 text-white overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1920&q=80" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 py-16 text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm mb-4">
              <Sparkles size={16} /> Special Offer
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-4">{heroAdvert.title}</h2>
            <p className="text-xl text-amber-100 mb-8">{heroAdvert.content}</p>
            {heroAdvert.target_url && (
              <Link to={heroAdvert.target_url} className="inline-flex items-center gap-2 bg-white text-amber-700 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-amber-50 transition shadow-xl">
                Shop Now <ArrowRight size={20} />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Active Promotions */}
      {promotions?.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center gap-2 mb-8">
            <Tag size={24} className="text-red-500" />
            <h2 className="text-3xl font-black text-gray-900">Hot Deals</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promotions.map((promo: any, i: number) => (
              <div key={promo.id || i} className="group relative bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                <div className="absolute top-0 right-0 bg-red-500 text-white px-4 py-2 rounded-bl-2xl font-bold text-sm z-10">
                  {promo.discount_percent ? promo.discount_percent + '% OFF' : 'DEAL'}
                </div>
                <div className="h-48 bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                  <span className="text-6xl">S</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800">{promo.name}</h3>
                  <p className="text-gray-500 mt-2">{promo.product_name || promo.category_name || 'Limited time offer'}</p>
                  <Link to="/shop/products" className="inline-flex items-center gap-2 mt-4 text-amber-700 font-bold group-hover:underline">
                    Shop Now <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

