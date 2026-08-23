import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '../services/api';
import { Mail, Send, X } from 'lucide-react';

export default function EmailComposer({ onClose, recipient }: any) {
  const [formData, setFormData] = useState({
    to: recipient || '',
    subject: '',
    body: '',
  });

  const sendEmail = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/messages/email', data);
      return res.data;
    },
    onSuccess: () => {
      alert('Email sent successfully!');
      onClose?.();
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-[600px] p-6 modal-animation shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Mail size={20} className="text-blue-600" />
            Compose Email
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">To *</label>
            <input
              type="email"
              value={formData.to}
              onChange={(e) => setFormData({ ...formData, to: e.target.value })}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
              placeholder="recipient@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Subject *</label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
              placeholder="Email subject..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Message *</label>
            <textarea
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
              rows={6}
              placeholder="Write your message..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">
            Cancel
          </button>
          <button
            onClick={() => sendEmail.mutate(formData)}
            disabled={!formData.to || !formData.subject || !formData.body || sendEmail.isPending}
            className="btn-gradient flex items-center gap-2"
          >
            <Send size={16} />
            {sendEmail.isPending ? 'Sending...' : 'Send Email'}
          </button>
        </div>
      </div>
    </div>
  );
}
