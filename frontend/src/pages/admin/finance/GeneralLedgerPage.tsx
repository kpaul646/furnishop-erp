import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../../services/api';
import PremiumDataGrid from '../../../components/PremiumDataGrid';
import { generateEntryNumber, getEntryNumberFormat } from '../../../utils/entryNumberGenerator';

export default function GeneralLedgerPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    entryNumber: generateEntryNumber('journalEntry', getEntryNumberFormat('journalEntry')),
    entryDate: new Date().toISOString().split('T')[0],
    description: '',
    lines: [{ accountId: '', debit: 0, credit: 0, description: '' }]
  });

  const { data: entriesData } = useQuery({
    queryKey: ['journal-entries'],
    queryFn: async () => {
      const res = await api.get('/finance/journal-entries');
      return res.data.data.entries || [];
    }
  });

  const { data: accountsData } = useQuery({
    queryKey: ['chart-of-accounts'],
    queryFn: async () => {
      const res = await api.get('/finance/accounts');
      return res.data.data.accounts || [];
    }
  });

  const createEntry = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/finance/journal-entries', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['journal-entries'] });
      setShowForm(false);
      setFormData({
        entryNumber: generateEntryNumber('journalEntry', getEntryNumberFormat('journalEntry')),
        entryDate: new Date().toISOString().split('T')[0],
        description: '',
        lines: [{ accountId: '', debit: 0, credit: 0, description: '' }]
      });
    }
  });

  const columns = [
    { key: 'entry_number', label: 'Entry Number' },
    { key: 'entry_date', label: 'Date' },
    { key: 'description', label: 'Description' },
    {
      key: 'status',
      label: 'Status',
      render: (value: string) => (
        <span className="px-2 py-1 rounded text-xs font-semibold" style={{
          background: value === 'posted' ? '#DFF6DD' : '#FFF4CE',
          color: value === 'posted' ? '#107C10' : '#8A6D00'
        }}>
          {value ? value.toUpperCase() : 'DRAFT'}
        </span>
      )
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">General Ledger</h1>
        <p className="text-sm text-[#605E5C]">Record and manage journal entries</p>
      </div>

      <PremiumDataGrid
        title="Journal Entries"
        columns={columns}
        data={entriesData || []}
        onAdd={() => setShowForm(true)}
      />

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[700px] p-6 max-h-[90vh] overflow-y-auto modal-animation shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">New Journal Entry</h2>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 rounded-lg">✕</button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Entry Number (Auto-generated - editable)</label>
                  <input 
                    type="text" 
                    value={formData.entryNumber} 
                    onChange={(e) => setFormData({ ...formData, entryNumber: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Date</label>
                  <input 
                    type="date" 
                    value={formData.entryDate} 
                    onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })} 
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
                <input 
                  type="text" 
                  value={formData.description} 
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                />
              </div>
              
              <div>
                <h3 className="text-sm font-bold mb-2">Entry Lines</h3>
                {formData.lines.map((line, index) => (
                  <div key={index} className="grid grid-cols-4 gap-2 mb-2">
                    <select
                      value={line.accountId}
                      onChange={(e) => {
                        const newLines = [...formData.lines];
                        newLines[index].accountId = e.target.value;
                        setFormData({ ...formData, lines: newLines });
                      }}
                      className="px-2 py-1.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Account</option>
                      {accountsData?.map((acc: any) => (
                        <option key={acc.id} value={acc.id}>{acc.code} - {acc.name}</option>
                      ))}
                    </select>
                    <input type="number" placeholder="Debit" value={line.debit} onChange={(e) => {
                      const newLines = [...formData.lines];
                      newLines[index].debit = parseFloat(e.target.value) || 0;
                      setFormData({ ...formData, lines: newLines });
                    }} className="px-2 py-1.5 border border-slate-300 rounded-lg text-xs" />
                    <input type="number" placeholder="Credit" value={line.credit} onChange={(e) => {
                      const newLines = [...formData.lines];
                      newLines[index].credit = parseFloat(e.target.value) || 0;
                      setFormData({ ...formData, lines: newLines });
                    }} className="px-2 py-1.5 border border-slate-300 rounded-lg text-xs" />
                    <button onClick={() => setFormData({ ...formData, lines: formData.lines.filter((_, i) => i !== index) })} className="text-red-500 text-xs">Remove</button>
                  </div>
                ))}
                <button onClick={() => setFormData({ ...formData, lines: [...formData.lines, { accountId: '', debit: 0, credit: 0, description: '' }] })} className="text-blue-600 text-xs font-semibold">+ Add Line</button>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">Cancel</button>
              <button onClick={() => createEntry.mutate(formData)} disabled={!formData.entryNumber || createEntry.isPending} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg disabled:opacity-50">
                {createEntry.isPending ? 'Creating...' : 'Create Entry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
