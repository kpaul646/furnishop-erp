import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../services/api';
import PremiumDataGrid from '../../../components/PremiumDataGrid';

export default function LeadsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    leadNumber: 'LEAD-' + Date.now(),
    firstName: '',
    lastName: '',
    companyName: '',
    phone: '',
    email: '',
    source: 'website',
  });

  const { data: leadsData } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const res = await api.get('/sales/leads');
      return res.data.data.leads || [];
    }
  });

  const createLead = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/sales/leads', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setShowForm(false);
      setFormData({
        leadNumber: 'LEAD-' + Date.now(),
        firstName: '',
        lastName: '',
        companyName: '',
        phone: '',
        email: '',
        source: 'website',
      });
    }
  });

  const columns = [
    { key: 'lead_number', label: 'Lead No.' },
    {
      key: 'name',
      label: 'Name',
      render: (_: any, row: any) => {
        const fullName = (row.first_name + ' ' + row.last_name).trim();
        return fullName || row.company_name || '—';
      }
    },
    { key: 'company_name', label: 'Company' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { key: 'source', label: 'Source' },
    {
      key: 'status',
      label: 'Status',
      render: (value: string) => (
        <span className="px-2 py-1 rounded text-xs font-semibold" style={{
          background: value === 'new' ? '#EFF6FC' : value === 'contacted' ? '#FFF4CE' : value === 'qualified' ? '#DFF6DD' : '#FDE7E9',
          color: value === 'new' ? '#0078D4' : value === 'contacted' ? '#8A6D00' : value === 'qualified' ? '#107C10' : '#D13438'
        }}>
          {value ? value.toUpperCase() : 'NEW'}
        </span>
      )
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">Leads</h1>
        <p className="text-sm text-[#605E5C]">Capture and manage potential customers</p>
      </div>

      <PremiumDataGrid
        title="Sales Leads"
        columns={columns}
        data={leadsData || []}
        onAdd={() => setShowForm(true)}
      />

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg w-[600px] p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4">New Lead</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Lead Number</label>
                <input type="text" value={formData.leadNumber} className="w-full px-3 py-2 border border-[#E1DFDD] bg-[#F3F2F1] rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Source</label>
                <select value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value })} className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm">
                  <option value="website">Website</option>
                  <option value="referral">Referral</option>
                  <option value="walk-in">Walk-in</option>
                  <option value="social_media">Social Media</option>
                  <option value="phone">Phone</option>
                  <option value="email">Email</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">First Name</label>
                <input type="text" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm" placeholder="John" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Last Name</label>
                <input type="text" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm" placeholder="Doe" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Company Name</label>
                <input type="text" value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm" placeholder="Company Ltd" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Phone</label>
                <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm" placeholder="+254..." />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#605E5C] mb-1">Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-[#8A8886] rounded text-sm" placeholder="john@company.com" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-[#605E5C] border border-[#8A8886] rounded">
                Cancel
              </button>
              <button
                onClick={() => createLead.mutate(formData)}
                disabled={(!formData.firstName && !formData.companyName) || createLead.isPending}
                className="px-4 py-2 text-sm bg-[#0078D4] text-white rounded disabled:opacity-50"
              >
                {createLead.isPending ? 'Creating...' : 'Create Lead'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


