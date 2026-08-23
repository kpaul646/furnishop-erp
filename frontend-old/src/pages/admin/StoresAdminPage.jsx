import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import api, { setAuthToken } from '../../services/api';

export default function StoresAdminPage() {
  const [stores, setStores] = useState([]);
  const [form, setForm] = useState({ name: '', code: '', address: '', phone: '', region: '' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);
    loadStores();
  }, []);

  const loadStores = async () => {
    try {
      const res = await api.get('/stores');
      setStores(res.data.stores || res.data.data?.stores || []);
    } catch (err) {
      toast.error('Failed to load stores');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/stores', form);
      toast.success('Store created!');
      setForm({ name: '', code: '', address: '', phone: '', region: '' });
      setShowForm(false);
      loadStores();
    } catch (err) {
      toast.error(err.response?.data?.error?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Toaster position="top-right" />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Stores ({stores.length})</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-amber-700 text-white px-6 py-3 rounded-xl font-semibold hover:bg-amber-800 transition shadow-lg">
          + Add Store
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-amber-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">New Store</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Store Name *" className="border rounded-xl px-4 py-3" required />
              <input value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="Store Code *" className="border rounded-xl px-4 py-3" required />
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Address *" className="border rounded-xl px-4 py-3 col-span-2" required />
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Phone" className="border rounded-xl px-4 py-3" />
              <input value={form.region} onChange={e => setForm({...form, region: e.target.value})} placeholder="Region" className="border rounded-xl px-4 py-3" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={loading} className="bg-amber-700 text-white px-6 py-3 rounded-xl font-semibold hover:bg-amber-800 disabled:opacity-50">
                {loading ? 'Saving...' : 'Create Store'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-300">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stores.map(store => (
          <div key={store.id} className="bg-white rounded-2xl shadow-sm border p-6 hover:shadow-md transition">
            <div className="text-4xl mb-3">S</div>
            <h3 className="text-xl font-bold text-gray-800">{store.name}</h3>
            <p className="text-sm text-gray-500">Code: {store.code}</p>
            <p className="text-sm text-gray-500">{store.region}</p>
            <p className="text-xs text-gray-400 mt-2">{store.is_active ? 'Active' : 'Inactive'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
