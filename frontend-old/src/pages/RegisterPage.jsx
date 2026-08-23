import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../services/api';
import Logo from '../components/Logo';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      await register(form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-amber-600 to-amber-900 items-center justify-center p-12">
        <div className="text-white text-center max-w-md">
          <Logo size="lg" white={true} />
          <p className="text-xl text-amber-200 leading-relaxed mt-8">Create an account and start shopping for quality furniture today.</p>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Logo size="md" />
            <p className="text-gray-500 mt-4">Join FurniShop and start shopping</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
            {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{success}</div>}
            <input type="text" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} placeholder="Full Name" className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" required />
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email Address" className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" required />
            <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Phone Number" className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" />
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Password (min 12 characters)" className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" required />
            <button type="submit" disabled={loading} className="w-full bg-amber-700 text-white py-3 rounded-xl font-semibold text-lg hover:bg-amber-800 disabled:opacity-50 transition">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account? <Link to="/login" className="text-amber-700 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
