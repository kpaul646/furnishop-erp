import { useState, useEffect } from 'react';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1920&q=80',
    title: 'Premium Living Room Collection',
    subtitle: 'Transform your space with elegant furniture',
    cta: 'Shop Living Room',
    link: '/products?category=living-room',
  },
  {
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1920&q=80',
    title: 'Modern Bedroom Sets',
    subtitle: 'Sleep in luxury with our handcrafted beds',
    cta: 'Explore Bedroom',
    link: '/products?category=bedroom',
  },
  {
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1920&q=80',
    title: 'Dining in Style',
    subtitle: 'Beautiful dining tables for memorable moments',
    cta: 'View Dining',
    link: '/products?category=dining',
  },
  {
    image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=1920&q=80',
    title: 'Office Furniture',
    subtitle: 'Productivity meets comfort and design',
    cta: 'Shop Office',
    link: '/products?category=office',
  },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-[600px] md:h-[700px] overflow-hidden">
      {slides.map((slide, index) => (
        <div
          key={index}
          className="absolute inset-0 transition-all duration-1000 ease-in-out"
          style={{
            opacity: index === current ? 1 : 0,
            transform: 'scale(' + (index === current ? 1 : 1.1) + ')',
            zIndex: index === current ? 1 : 0,
          }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url(' + slide.image + ')' }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          <div className="relative z-10 h-full flex items-center">
            <div className="max-w-7xl mx-auto px-4 w-full">
              <div className="max-w-xl text-white transform transition-all duration-700"
                style={{
                  opacity: index === current ? 1 : 0,
                  transform: 'translateY(' + (index === current ? 0 : '30px') + ')',
                }}>
                <h1 className="text-5xl md:text-7xl font-bold mb-4 leading-tight drop-shadow-lg"
                  style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                  {slide.title}
                </h1>
                <p className="text-xl md:text-2xl text-gray-200 mb-8 drop-shadow-md">
                  {slide.subtitle}
                </p>
                <a href={slide.link}
                  className="inline-block bg-amber-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-amber-500 transition-all transform hover:scale-105 hover:shadow-2xl"
                  style={{ boxShadow: '0 10px 40px rgba(180, 83, 9, 0.5)' }}>
                  {slide.cta}
                </a>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Slider Dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className="transition-all duration-300 rounded-full"
            style={{
              width: index === current ? '32px' : '12px',
              height: '12px',
              backgroundColor: index === current ? '#d97706' : 'rgba(255,255,255,0.5)',
            }}
          />
        ))}
      </div>
    </div>
  );
}
