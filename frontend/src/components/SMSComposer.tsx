import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '../services/api';
import { MessageSquare, Send, X, Smartphone } from 'lucide-react';

export default function SMSComposer({ onClose, recipient }: any) {
  const [formData, setFormData] = useState({
    phone: recipient || '',
    message: '',
  });

  const sendSMS = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/messages/sms', data);
      return res.data;
    },
    onSuccess: () => {
      alert('SMS sent successfully!');
      onClose?.();
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Smartphone size={20} className="text-green-600" />
            Send SMS
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number *</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
              placeholder="+254700000000"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Message *</label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
              rows={5}
              placeholder="Type your SMS message..."
              maxLength={160}
            />
            <p className="text-xs text-slate-400 mt-1">{formData.message.length}/160 characters</p>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">
            Cancel
          </button>
          <button
            onClick={() => sendSMS.mutate(formData)}
            disabled={!formData.phone || !formData.message || sendSMS.isPending}
            className="btn-gradient flex items-center gap-2"
          >
            <Send size={16} />
            {sendSMS.isPending ? 'Sending...' : 'Send SMS'}
          </button>
        </div>
      </div>
    </div>
  );
}
