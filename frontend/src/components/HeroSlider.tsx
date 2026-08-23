import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

const slides = [
  {
    title: 'Transform Your Living Space',
    subtitle: 'Premium sofas, coffee tables & entertainment units',
    price: 'From KES 15,000',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200',
    link: '/shop/products',
  },
  {
    title: 'Sleep in Perfect Comfort',
    subtitle: 'Luxury beds & bedroom sets for ultimate rest',
    price: 'From KES 25,000',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200',
    link: '/shop/products',
  },
  {
    title: 'Gather Around Elegance',
    subtitle: 'Beautiful dining sets for memorable moments',
    price: 'From KES 35,000',
    image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=1200',
    link: '/shop/products',
  },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent(prev => (prev + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-[450px] md:h-[550px] overflow-hidden bg-gray-900">
      {slides.map((slide, index) => (
        <div key={index} className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: index === current ? 1 : 0, zIndex: index === current ? 1 : 0 }}>
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(' + slide.image + ')' }} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
          
          <div className="relative z-10 h-full flex items-center">
            <div className="max-w-7xl mx-auto px-6 w-full">
              <div style={{ opacity: index === current ? 1 : 0, transform: 'translateY(' + (index === current ? 0 : '20px') + ')', transition: 'all 0.6s ease' }}>
                <h1 className="text-3xl md:text-5xl font-black text-white mb-3 leading-tight max-w-lg">
                  {slide.title}
                </h1>
                <p className="text-gray-200 text-lg mb-2 max-w-md">{slide.subtitle}</p>
                <p className="text-amber-400 text-2xl font-black mb-6">{slide.price}</p>
                <Link to={slide.link} className="inline-flex items-center gap-2 bg-amber-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-amber-500 transition shadow-lg">
                  Shop Now <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      <button onClick={() => setCurrent(c => (c - 1 + slides.length) % slides.length)} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition">
        <ChevronLeft size={20} />
      </button>
      <button onClick={() => setCurrent(c => (c + 1) % slides.length)} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition">
        <ChevronRight size={20} />
      </button>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {slides.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className="rounded-full transition-all"
            style={{ width: i === current ? '28px' : '8px', height: '8px', backgroundColor: i === current ? '#f59e0b' : 'rgba(255,255,255,0.5)' }} />
        ))}
      </div>
    </div>
  );
}
