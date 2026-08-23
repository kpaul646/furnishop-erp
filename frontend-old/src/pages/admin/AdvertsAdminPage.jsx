import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import api, { setAuthToken } from '../../services/api';

export default function AdvertsAdminPage() {
  const [adverts, setAdverts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('banners');
  const [form, setForm] = useState({
    title: '', type: 'banner', content: '', imageUrl: '',
    targetUrl: '', placement: 'homepage_hero', priority: 10,
    startDate: '', endDate: '', productId: '', categoryId: '',
    discountPercent: '', discountAmount: '',
  });

  const getToken = () => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);
    return token;
  };

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api.get('/adverts'),
      api.get('/adverts/promotions/active'),
      api.get('/products'),
      api.get('/products/categories'),
    ]).then(([a, p, prod, cat]) => {
      setAdverts(a.data.adverts || []);
      setPromotions(p.data.promotions || []);
      setProducts(prod.data.products || []);
      setCategories(cat.data.categories || []);
    }).catch(() => toast.error('Failed to load data'));
  }, []);

  const refreshData = () => {
    getToken();
    Promise.all([
      api.get('/adverts'),
      api.get('/adverts/promotions/active'),
      api.get('/products'),
    ]).then(([a, p, prod]) => {
      setAdverts(a.data.adverts || []);
      setPromotions(p.data.promotions || []);
      setProducts(prod.data.products || []);
    }).catch(() => {});
  };

  const handleCreateBanner = async (e) => {
    e.preventDefault();
    getToken();
    try {
      await api.post('/adverts', {
        title: form.title, type: 'banner', content: form.content,
        imageUrl: form.imageUrl, targetUrl: form.targetUrl,
        placement: form.placement, priority: parseInt(form.priority),
        startDate: form.startDate || null, endDate: form.endDate || null,
      });
      toast.success('Banner created!');
      setForm({ title: '', type: 'banner', content: '', imageUrl: '', targetUrl: '', placement: 'homepage_hero', priority: 10, startDate: '', endDate: '', productId: '', categoryId: '', discountPercent: '', discountAmount: '' });
      refreshData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleCreatePromotion = async (e) => {
    e.preventDefault();
    getToken();
    try {
      await api.post('/adverts/promotions', {
        name: form.title, type: form.productId ? 'product' : 'category',
        discountPercent: form.discountPercent ? parseFloat(form.discountPercent) : null,
        discountAmount: form.discountAmount ? parseFloat(form.discountAmount) : null,
        productId: form.productId || null, categoryId: form.categoryId || null,
        startDate: form.startDate || null, endDate: form.endDate || null,
      });
      toast.success('Promotion created!');
      setForm({ title: '', type: 'banner', content: '', imageUrl: '', targetUrl: '', placement: 'homepage_hero', priority: 10, startDate: '', endDate: '', productId: '', categoryId: '', discountPercent: '', discountAmount: '' });
      refreshData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleDeleteBanner = async (id) => {
    if (!confirm('Delete this banner?')) return;
    getToken();
    try {
      await api.patch('/adverts/' + id, { isActive: false });
      toast.success('Banner removed');
      refreshData();
    } catch (err) { toast.error('Failed'); }
  };

  return (
    <div>
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Adverts & Promotions</h1>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('banners')} className={'px-6 py-2 rounded-xl font-medium ' + (tab === 'banners' ? 'bg-amber-700 text-white' : 'bg-gray-200 text-gray-700')}>Banners</button>
        <button onClick={() => setTab('promotions')} className={'px-6 py-2 rounded-xl font-medium ' + (tab === 'promotions' ? 'bg-amber-700 text-white' : 'bg-gray-200 text-gray-700')}>Promotions & Offers</button>
      </div>

      {tab === 'banners' && (
        <div>
          <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Create Banner</h2>
            <form onSubmit={handleCreateBanner} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Banner Title *" className="border rounded-xl px-4 py-3" required />
                <select value={form.placement} onChange={e => setForm({...form, placement: e.target.value})} className="border rounded-xl px-4 py-3">
                  <option value="homepage_hero">Homepage Hero</option>
                  <option value="sidebar">Sidebar</option>
                  <option value="banner_top">Top Banner</option>
                </select>
                <input value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="Content text" className="border rounded-xl px-4 py-3 col-span-2" />
                <input value={form.targetUrl} onChange={e => setForm({...form, targetUrl: e.target.value})} placeholder="Target URL" className="border rounded-xl px-4 py-3" />
                <input value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} placeholder="Priority" type="number" className="border rounded-xl px-4 py-3" />
                <input value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} type="datetime-local" className="border rounded-xl px-4 py-3" />
                <input value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} type="datetime-local" className="border rounded-xl px-4 py-3" />
              </div>
              <button type="submit" className="bg-amber-700 text-white px-6 py-3 rounded-xl font-semibold">Publish Banner</button>
            </form>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left"><tr><th className="p-4">Title</th><th className="p-4">Placement</th><th className="p-4">Active</th><th className="p-4">Actions</th></tr></thead>
              <tbody>
                {adverts.map(a => (
                  <tr key={a.id} className="border-t">
                    <td className="p-4 font-medium">{a.title}</td><td className="p-4">{a.placement}</td><td className="p-4">{a.is_active ? 'Yes' : 'No'}</td>
                    <td className="p-4"><button onClick={() => handleDeleteBanner(a.id)} className="text-red-500 hover:text-red-700">Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'promotions' && (
        <div>
          <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Create Promotion</h2>
            <form onSubmit={handleCreatePromotion} className="space-y-4">
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Promotion Name *" className="border rounded-xl px-4 py-3 w-full" required />
              <div className="grid grid-cols-2 gap-4">
                <select value={form.productId} onChange={e => setForm({...form, productId: e.target.value, categoryId: ''})} className="border rounded-xl px-4 py-3">
                  <option value="">Select product</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value, productId: ''})} className="border rounded-xl px-4 py-3">
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input value={form.discountPercent} onChange={e => setForm({...form, discountPercent: e.target.value})} placeholder="Discount %" type="number" className="border rounded-xl px-4 py-3" />
                <input value={form.discountAmount} onChange={e => setForm({...form, discountAmount: e.target.value})} placeholder="Discount KES" type="number" className="border rounded-xl px-4 py-3" />
                <input value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} type="datetime-local" className="border rounded-xl px-4 py-3" />
                <input value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} type="datetime-local" className="border rounded-xl px-4 py-3" />
              </div>
              <button type="submit" className="bg-green-700 text-white px-6 py-3 rounded-xl font-semibold">Create Promotion</button>
            </form>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left"><tr><th className="p-4">Name</th><th className="p-4">Discount</th><th className="p-4">Applies To</th></tr></thead>
              <tbody>
                {promotions.map(p => (
                  <tr key={p.id} className="border-t">
                    <td className="p-4 font-medium">{p.name}</td>
                    <td className="p-4">{p.discount_percent ? p.discount_percent + '%' : ''} {p.discount_amount ? 'KES ' + p.discount_amount : ''}</td>
                    <td className="p-4">{p.product_name || p.category_name || 'All'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

