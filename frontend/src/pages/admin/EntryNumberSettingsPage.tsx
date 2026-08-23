import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Save, RefreshCw, Hash, Calendar, Type } from 'lucide-react';

export default function EntryNumberSettingsPage() {
  const queryClient = useQueryClient();
  const [formats, setFormats] = useState({
    journalEntry: 'JE-{YYYY}{MM}{DD}-{SEQ}',
    employee: 'EMP-{SEQ}',
    lead: 'LEAD-{YYYY}{MM}-{SEQ}',
    order: 'ORD-{YYYY}{MM}{DD}-{SEQ}',
    invoice: 'INV-{YYYY}{MM}-{SEQ}',
    product: 'SKU-{SEQ}',
    transfer: 'TRF-{YYYY}{MM}{DD}-{SEQ}',
    case: 'CASE-{SEQ}',
    project: 'PRJ-{YYYY}-{SEQ}',
  });

  const saveFormats = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/admin/settings/entry-formats', data);
      return res.data;
    },
    onSuccess: () => {
      alert('Entry number formats saved successfully!');
    }
  });

  const formatVariables = [
    { key: '{YYYY}', label: 'Year (2026)' },
    { key: '{YY}', label: 'Year Short (26)' },
    { key: '{MM}', label: 'Month (08)' },
    { key: '{DD}', label: 'Day (23)' },
    { key: '{SEQ}', label: 'Sequence (001)' },
    { key: '{RANDOM}', label: 'Random Number' },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Entry Number Formats
        </h1>
        <p className="text-slate-600 mt-1">Customize how entry numbers are generated</p>
      </div>

      {/* Format Variables Guide */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-slate-800 mb-4">Available Variables</h3>
        <div className="grid grid-cols-2 gap-3">
          {formatVariables.map((variable, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <code className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded">{variable.key}</code>
              <span className="text-sm text-slate-600">{variable.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Format Settings */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-slate-800 mb-6">Entry Number Formats</h3>
        <div className="space-y-4">
          {Object.entries(formats).map(([key, value]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 capitalize">
                {key.replace(/([A-Z])/g, ' ').trim()} Format
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => setFormats({ ...formats, [key]: e.target.value })}
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={() => {
                    // Preview the format
                    const now = new Date();
                    let preview = value;
                    preview = preview.replace('{YYYY}', now.getFullYear().toString());
                    preview = preview.replace('{YY}', now.getFullYear().toString().slice(-2));
                    preview = preview.replace('{MM}', (now.getMonth() + 1).toString().padStart(2, '0'));
                    preview = preview.replace('{DD}', now.getDate().toString().padStart(2, '0'));
                    preview = preview.replace('{SEQ}', '001');
                    preview = preview.replace('{RANDOM}', '4821');
                    alert('Preview: ' + preview);
                  }}
                  className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                  title="Preview format"
                >
                  <RefreshCw size={16} className="text-slate-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={() => saveFormats.mutate(formats)}
        disabled={saveFormats.isPending}
        className="btn-gradient flex items-center gap-2"
      >
        <Save size={16} />
        {saveFormats.isPending ? 'Saving...' : 'Save Formats'}
      </button>
    </div>
  );
}
