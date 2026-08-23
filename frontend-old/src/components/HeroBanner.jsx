import { useState, useEffect } from 'react';
import { getActiveAdverts } from '../services/api';

export default function HeroBanner() {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    getActiveAdverts().then(res => {
      setBanners(res.data.adverts?.filter(a => a.placement === 'homepage_hero') || []);
    }).catch(() => {});
  }, []);

  if (!banners.length) {
    return (
      <div className="bg-amber-700 text-white py-20 text-center">
        <h1 className="text-5xl font-bold mb-4">Furnish Your Dream Home</h1>
        <p className="text-xl text-amber-100">Quality furniture at unbeatable prices</p>
      </div>
    );
  }

  return (
    <div className="bg-amber-700 text-white py-20 text-center">
      <h1 className="text-5xl font-bold mb-4">{banners[0].title}</h1>
      <p className="text-xl text-amber-100">{banners[0].content}</p>
    </div>
  );
}
