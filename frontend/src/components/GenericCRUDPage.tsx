import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import PremiumDataGrid from './PremiumDataGrid';

export default function GenericCRUDPage({ title, description, apiEndpoint, queryKey, columns, fields = [], defaultValues = {}, gridTitle }: any) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(defaultValues);

  const { data: records, isLoading } = useQuery({
    queryKey: [queryKey],
    queryFn: async () => {
      const res = await api.get(apiEndpoint);
      return res.data.data;
    }
  });

  const createRecord = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post(apiEndpoint, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setShowForm(false);
      setFormData(defaultValues);
    }
  });

  const getRecordsList = () => {
    if (!records) return [];
    if (Array.isArray(records)) return records;
    const keys = Object.keys(records);
    if (keys.length === 1 && Array.isArray(records[keys[0]])) {
      return records[keys[0]];
    }
    return [];
  };

  const recordsList = getRecordsList();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {title}
          </h1>
          <p className="text-slate-600 mt-1">{description}</p>
        </div>
      </div>

      <PremiumDataGrid
        title={gridTitle || title}
        columns={columns}
        data={recordsList}
        onAdd={() => setShowForm(true)}
      />

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-[600px] p-6 max-h-[90vh] overflow-y-auto modal-animation shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">New {title.replace(/s$/, '')}</h2>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 rounded-lg transition">
                <span className="text-slate-500">✕</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {fields.map((field: any, index: number) => (
                <div key={index} className={field.colSpan ? 'col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select...</option>
                      {field.options?.map((opt: any) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={3}
                      placeholder={field.placeholder}
                    />
                  ) : (
                    <input
                      type={field.type || 'text'}
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                Cancel
              </button>
              <button
                onClick={() => createRecord.mutate(formData)}
                disabled={createRecord.isPending || fields.some((f: any) => f.required && !formData[f.name])}
                className="btn-gradient"
              >
                {createRecord.isPending ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
