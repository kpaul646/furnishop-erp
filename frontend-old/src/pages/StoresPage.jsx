import { useState, useEffect } from 'react';
import { getStores } from '../services/api';

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  useEffect(() => { getStores().then(res => setStores(res.data.stores || [])).catch(() => {}); }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Our Stores</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {stores.map(store => (
          <div key={store.id} className="bg-white rounded-xl shadow p-6">
            <div className="text-4xl mb-3">S</div>
            <h3 className="text-xl font-bold text-gray-800">{store.name}</h3>
            <p className="text-sm text-gray-500">Code: {store.code}</p>
            <p className="text-sm text-gray-500">{store.region}</p>
            <p className="text-amber-700 font-semibold mt-2">{store.productCount} products</p>
          </div>
        ))}
      </div>
    </div>
  );
}
