import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function OffersPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [promotions, setPromotions] = useState([]);

  useEffect(() => {
    api.get('/adverts/promotions/active').then(res => {
      setPromotions(res.data.promotions || []);
    }).catch(() => {});
  }, []);

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-50 bg-gradient-to-b from-amber-500 to-amber-700 text-white p-4 rounded-l-2xl shadow-2xl hover:shadow-amber-500/50 transition-all duration-300 transform hover:scale-110"
        style={{ boxShadow: '0 20px 60px rgba(180, 83, 9, 0.4)' }}>
        <div className="text-sm font-bold tracking-widest" style={{ writingMode: 'vertical-rl' }}>OFFERS</div>
      </button>

      <div className="fixed right-0 top-0 h-full z-40 transition-all duration-500 ease-in-out"
        style={{ transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}>
        <div className="h-full w-80 bg-gradient-to-b from-gray-900 to-gray-800 text-white shadow-2xl overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Special Offers</h2>
              <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center">X</button>
            </div>

            {promotions.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                <p className="text-4xl mb-3">S</p>
                <p>No active offers right now. Check back soon!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {promotions.map((promo, i) => (
                  <Link key={promo.id || i} to={promo.product_id ? '/products/' + promo.product_slug : '/products'}
                    className="block bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-xl font-bold backdrop-blur-sm">
                        {promo.discount_percent ? promo.discount_percent + '%' : 'S'}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-white">{promo.name}</h3>
                        <p className="text-sm text-white/80">
                          {promo.product_name || promo.category_name || 'Store-wide offer'}
                        </p>
                        {promo.discount_percent && (
                          <p className="text-lg font-bold text-white mt-1">{promo.discount_percent}% OFF</p>
                        )}
                        {promo.discount_amount && (
                          <p className="text-lg font-bold text-white mt-1">KES {promo.discount_amount} OFF</p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-8 bg-white/10 rounded-2xl p-5 backdrop-blur-sm border border-white/10">
              <h3 className="text-center text-amber-400 font-bold mb-3">Limited Time Only!</h3>
              <p className="text-center text-sm text-gray-300">Grab these deals before they expire.</p>
            </div>
          </div>
        </div>
      </div>

      {isOpen && <div className="fixed inset-0 bg-black/50 z-30" onClick={() => setIsOpen(false)} />}
    </>
  );
}
