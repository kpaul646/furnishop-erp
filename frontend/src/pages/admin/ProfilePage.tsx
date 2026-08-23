import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useAuthStore } from '../../stores/auth.store';
import { User, Mail, Phone, Shield, Camera, Save, Key, Bell } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: user?.email || '',
  });

  const updateProfile = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.patch('/auth/profile', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      alert('Profile updated successfully!');
    }
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'password', label: 'Password', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          My Profile
        </h1>
        <p className="text-slate-600 mt-1">Manage your personal information and preferences</p>
      </div>

      {/* Profile Card */}
      <div className="glass-card overflow-hidden">
        {/* Cover */}
        <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-500 relative">
          <div className="absolute -bottom-12 left-6">
            <div className="w-24 h-24 rounded-full border-4 border-white bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold shadow-xl">
              {user?.email?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
          <button className="absolute bottom-3 right-3 p-2 bg-white/20 rounded-full hover:bg-white/30 transition">
            <Camera size={18} className="text-white" />
          </button>
        </div>

        {/* Info */}
        <div className="pt-14 px-6 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {user?.email?.split('@')[0] || 'Admin'}
              </h2>
              <p className="text-slate-500 text-sm flex items-center gap-1 mt-1">
                <Mail size={14} />
                {user?.email}
              </p>
            </div>
            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full">
              Administrator
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-card">
        <div className="flex border-b border-slate-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={'flex items-center gap-2 px-6 py-4 text-sm font-semibold transition border-b-2 ' + (activeTab === tab.id ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-800')}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'profile' && (
            <div className="space-y-4 max-w-xl">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
                    placeholder="Doe"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm"
                  placeholder="+254700000000"
                />
              </div>
              <button
                onClick={() => updateProfile.mutate(formData)}
                disabled={updateProfile.isPending}
                className="btn-gradient flex items-center gap-2"
              >
                <Save size={16} />
                {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Current Password</label>
                <input type="password" className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">New Password</label>
                <input type="password" className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Confirm New Password</label>
                <input type="password" className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <button className="btn-gradient">Update Password</button>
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
                    <p className="text-xs text-slate-500">Receive emails about new orders and updates</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <div>
                    <p className="text-sm font-semibold">SMS Alerts</p>
                    <p className="text-xs text-slate-500">Get SMS for critical alerts and low stock</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer">
                  <input type="checkbox" className="rounded" />
                  <div>
                    <p className="text-sm font-semibold">Weekly Reports</p>
                    <p className="text-xs text-slate-500">Receive weekly summary of business performance</p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4 max-w-xl">
              <h3 className="font-bold text-slate-800">Security Settings</h3>
              <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm font-semibold">Two-Factor Authentication</p>
                  <p className="text-xs text-slate-500 mt-1">Add an extra layer of security to your account</p>
                  <button className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm">Enable 2FA</button>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm font-semibold">Active Sessions</p>
                  <p className="text-xs text-slate-500 mt-1">Currently logged in on 1 device</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-sm font-semibold text-red-600">Danger Zone</p>
                  <p className="text-xs text-slate-500 mt-1">Permanently delete your account</p>
                  <button className="mt-3 px-4 py-2 bg-red-500 text-white rounded-lg text-sm">Delete Account</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
