import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Logo from '../components/Logo';
import { Sparkles, ArrowRight, Shield, Gift, Users, XCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '' });
  const [error, setError] = useState('');
  const [errorDetails, setErrorDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrorDetails([]);
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      toast.success('Account created successfully!');
      navigate('/login');
    } catch (err) {
            const data = err.response?.data;
      // Handle both error formats: {error: "message"} and {success:false, error:{message:"..."}}
      const rawError = data?.error;
                  let message = typeof rawError === 'string' ? rawError : (rawError?.message || 'Registration failed');
      let details = typeof rawError === 'object' ? (rawError?.details || []) : [];
      // Check for specific error codes
      if (data?.error?.code === 'CONFLICT' || message.includes('already exists') || message.includes('already registered')) {
        message = 'An account with this email already exists. Please sign in instead.';
      }
      
      setError(message);
      setErrorDetails(details);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-gray-900 via-amber-900 to-gray-900">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-20 w-96 h-96 bg-amber-500 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 left-10 w-80 h-80 bg-amber-600 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>
        <div className="absolute inset-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 w-full">
          <div className="mb-10"><Logo size="xl" white={true} /></div>
          <div>
            <div className="inline-flex items-center gap-2 glass-dark text-amber-300 px-4 py-2 rounded-full text-sm font-bold mb-6 border border-amber-500/30"><Sparkles size={16} /> Join Our Community</div>
            <h1 className="text-5xl font-black text-white mb-4 leading-tight">Start Your <span className="text-amber-400">Furniture Journey</span></h1>
            <p className="text-xl text-gray-300 mb-10">Create your account and get access to premium furniture and exclusive deals.</p>
            <div className="grid grid-cols-3 gap-4 mb-10">
              {[{ icon: Gift, label: 'Exclusive Deals', sub: 'Members Only' },{ icon: Shield, label: 'Secure Shopping', sub: 'M-Pesa Protected' },{ icon: Users, label: 'Join Thousands', sub: 'Happy Customers' }].map((item, i) => {
                const Icon = item.icon;
                return <div key={i} className="glass-dark rounded-2xl p-4 text-center border border-white/10"><Icon size={24} className="text-amber-400 mx-auto mb-2" /><p className="text-white font-bold text-sm">{item.label}</p><p className="text-gray-400 text-xs">{item.sub}</p></div>;
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="lg:hidden mb-6"><Logo size="md" /></div>
            <h2 className="text-3xl font-black text-gray-900">Create Account</h2>
            <p className="text-gray-500 mt-2">Join FurniShop today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error Popup */}
            {error && (
              <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 animate-fadeIn">
                <div className="flex items-start gap-3">
                  <XCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-bold text-red-700">{error}</p>
                    {errorDetails.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {errorDetails.map((d, i) => (
                          <li key={i} className="text-sm text-red-600 flex items-start gap-2">
                            <span className="text-red-400 mt-0.5">•</span>
                            <span><strong>{d.field}:</strong> {d.message}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
              <input type="text" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})}
                placeholder="John Doe" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all" required />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                placeholder="you@example.com" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all" required />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
              <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                placeholder="0712345678" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                placeholder="Min 12 characters, uppercase, number, symbol" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all" required />
              <p className="text-xs text-gray-400 mt-1">Must have: 12+ characters, 1 uppercase, 1 number, 1 symbol</p>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-4 rounded-2xl font-black text-lg hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 transition-all transform hover:scale-[1.02] shadow-xl flex items-center justify-center gap-2">
              {loading ? <><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating Account...</> : <>Create Account <ArrowRight size={20} /></>}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account? <Link to="/login" className="text-amber-700 font-bold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}


