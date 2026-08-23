import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import Logo from '../components/Logo';
import { Sparkles, ArrowRight, Shield, Truck, Star } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore(state => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const redirectTo = await login(email, password);
      setEmail(''); setPassword(''); navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-gray-900 via-amber-900 to-gray-900">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-96 h-96 bg-amber-500 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-80 h-80 bg-amber-600 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>
        <div className="absolute inset-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 w-full">
          <div className="mb-10">
            <Logo size="xl" white={true} />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 glass-dark text-amber-300 px-4 py-2 rounded-full text-sm font-bold mb-6 border border-amber-500/30">
              <Sparkles size={16} /> Premium Furniture ERP
            </div>
            <h1 className="text-5xl font-black text-white mb-4 leading-tight">Manage Your <span className="text-amber-400">Furniture Empire</span></h1>
            <p className="text-xl text-gray-300 mb-10">Enterprise resource planning designed for furniture businesses.</p>
            <div className="grid grid-cols-3 gap-4 mb-10">
              {[{ icon: Truck, label: 'Free Delivery', sub: 'Nairobi' },{ icon: Shield, label: '2 Year Warranty', sub: 'All Products' },{ icon: Star, label: 'Premium Quality', sub: 'Handcrafted' }].map((item, i) => {
                const Icon = item.icon;
                return <div key={i} className="glass-dark rounded-2xl p-4 text-center border border-white/10"><Icon size={24} className="text-amber-400 mx-auto mb-2" /><p className="text-white font-bold text-sm">{item.label}</p><p className="text-gray-400 text-xs">{item.sub}</p></div>;
              })}
            </div>
          </div>
          <div className="glass-dark rounded-2xl p-6 border border-white/10">
            <p className="text-gray-300 italic text-sm mb-3">FurniShop transformed how we manage our furniture stores. Real-time inventory, POS, and analytics all in one place.</p>
            <div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-xs">P</div><div><p className="text-white font-bold text-sm">Paul Nduku Kamau</p><p className="text-gray-400 text-xs">Founder, FurniShop</p></div></div>
          </div>
        </div>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-10"><div className="lg:hidden mb-6"><Logo size="md" /></div><h2 className="text-3xl font-black text-gray-900">Welcome Back</h2><p className="text-gray-500 mt-2">Sign in to your dashboard</p></div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}
            <div><label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all text-lg" required /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-2">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all text-lg" required /></div>
            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-4 rounded-2xl font-black text-lg hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 transition-all transform hover:scale-[1.02] shadow-xl flex items-center justify-center gap-2">{loading ? <span className="flex items-center gap-2"><span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />Signing in...</span> : <>Sign In <ArrowRight size={20} /></>}</button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-8">Don't have an account? <Link to="/register" className="text-amber-700 font-bold hover:underline">Create one now</Link></p>
        </div>
      </div>
    </div>
  );
}

