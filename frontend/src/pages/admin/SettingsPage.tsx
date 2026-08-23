import { useState } from 'react';
import { Settings, User, Bell, Shield, Save } from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [formData, setFormData] = useState({
    companyName: 'FurniShop',
    email: 'info@furnishop.co.ke',
    phone: '+254700000000',
    address: 'Nairobi, Kenya',
    currency: 'KES',
    timezone: 'Africa/Nairobi',
  });

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Configure your system preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={'flex items-center gap-2 px-4 py-3 text-sm font-semibold transition border-b-2 whitespace-nowrap ' + (activeTab === tab.id ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-800')}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="card-3d p-6">
        {activeTab === 'general' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="font-bold text-slate-800">General Settings</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
                <input type="text" value={formData.companyName} onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Currency</label>
                <select value={formData.currency} onChange={(e) => setFormData({ ...formData, currency: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                  <option value="KES">KES</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <button className="btn-premium flex items-center gap-2">
              <Save size={16} /> Save Settings
            </button>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="font-bold text-slate-800">Profile Settings</h3>
            <p className="text-sm text-slate-500">Update your personal information</p>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="font-bold text-slate-800">Notification Preferences</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded" />
                <div>
                  <p className="text-sm font-semibold">Email Notifications</p>
                  <p className="text-xs text-slate-500">Receive emails about new orders</p>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded" />
                <div>
                  <p className="text-sm font-semibold">SMS Alerts</p>
                  <p className="text-xs text-slate-500">Get SMS for low stock</p>
                </div>
              </label>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-4 max-w-xl">
            <h3 className="font-bold text-slate-800">Security Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Current Password</label>
                <input type="password" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">New Password</label>
                <input type="password" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <button className="btn-premium">Update Password</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
