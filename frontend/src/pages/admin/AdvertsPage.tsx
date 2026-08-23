import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import PremiumDataGrid from '../../components/PremiumDataGrid';
import { Sparkles, Calendar, TrendingUp, Image, Plus } from 'lucide-react';

export default function AdvertsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    start_date: '',
    end_date: '',
    discount_percentage: '',
    is_active: true,
  });

  const { data: advertsData } = useQuery({
    queryKey: ['adverts'],
    queryFn: async () => {
      const res = await api.get('/adverts');
      return res.data.data?.adverts || res.data.adverts || [];
    }
  });

  const createAdvert = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/adverts', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adverts'] });
      setShowForm(false);
      setFormData({ title: '', description: '', image_url: '', start_date: '', end_date: '', discount_percentage: '', is_active: true });
    }
  });

  const adverts = advertsData || [];

  const columns = [
    {
      key: 'image_url',
      label: 'Image',
      render: (value: string) => (
        value ? (
          <img src={value} alt="Advert" className="w-16 h-12 rounded-lg object-cover" />
        ) : (
          <div className="w-16 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
            <Image size={16} className="text-slate-400" />
          </div>
        )
      )
    },
    { key: 'title', label: 'Title' },
    {
      key: 'discount_percentage',
      label: 'Discount',
      render: (value: number) => value ? (
        <span className="px-2 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600">
          -{value}% OFF
        </span>
      ) : '—'
    },
    { key: 'start_date', label: 'Start Date' },
    { key: 'end_date', label: 'End Date' },
    {
      key: 'is_active',
      label: 'Status',
      render: (value: boolean) => (
        <span className={'px-2 py-1 rounded-full text-xs font-semibold ' + (value ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-600')}>
          {value ? 'ACTIVE' : 'INACTIVE'}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Adverts & Promotions
          </h1>
          <p className="text-slate-600 mt-1">Create and manage marketing campaigns</p>
        </div>
      </div>

      {/* Ad Stats */}
      <div className="grid grid-cols-3 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-50">
              <Sparkles size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-slate-600">Active Adverts</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{adverts.filter((a: any) => a.is_active).length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-50">
              <TrendingUp size={20} className="text-green-600" />
            </div>
            <p className="text-sm text-slate-600">Total Promotions</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{adverts.length}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-50">
              <Calendar size={20} className="text-purple-600" />
            </div>
            <p className="text-sm text-slate-600">Upcoming</p>
          </div>
          <p className="text-3xl font-bold text-slate-800">{adverts.filter((a: any) => new Date(a.start_date) > new Date()).length}</p>
        </div>
      </div>

      {/* Adverts Grid */}
      <PremiumDataGrid
        title="Adverts"
        columns={columns}
        data={adverts}
        onAdd={() => setShowForm(true)}
      />

      {/* Add Advert Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Create New Advert</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Title *</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="e.g., Mega Sale!" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" rows={3} placeholder="Describe your promotion..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Image URL</label>
                <input type="text" value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="https://..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Start Date</label>
                  <input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">End Date</label>
                  <input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Discount (%)</label>
                <input type="number" value={formData.discount_percentage} onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" placeholder="e.g., 20" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">Cancel</button>
              <button onClick={() => createAdvert.mutate(formData)} disabled={!formData.title || createAdvert.isPending} className="btn-gradient">
                {createAdvert.isPending ? 'Creating...' : 'Create Advert'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
