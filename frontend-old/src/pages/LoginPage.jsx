import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    const isAdmin = user.roles?.some(r => r.name === 'super_admin' || r.name === 'store_manager' || r.name === 'regional_manager' || r.name === 'sales_associate');
    navigate(isAdmin ? '/admin' : '/account', { replace: true });
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn(email, password);
      const isAdmin = result.user.roles?.some(r => r.name === 'super_admin' || r.name === 'store_manager' || r.name === 'regional_manager' || r.name === 'sales_associate');
      navigate(isAdmin ? '/admin' : '/account', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-amber-600 to-amber-900 items-center justify-center p-12">
        <div className="text-white text-center max-w-md">
          <Logo size="lg" white={true} />
          <p className="text-xl text-amber-200 leading-relaxed mt-8">
            Quality furniture for your home and office. Shop online or visit our stores.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-6 text-center">
            <div><p className="text-3xl font-bold">100+</p><p className="text-amber-300 text-sm">Products</p></div>
            <div><p className="text-3xl font-bold">24/7</p><p className="text-amber-300 text-sm">Support</p></div>
            <div><p className="text-3xl font-bold">5</p><p className="text-amber-300 text-sm">Stores</p></div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Logo size="md" />
            <p className="text-gray-500 mt-4">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition" required />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-amber-700 text-white py-3 rounded-xl font-semibold text-lg hover:bg-amber-800 disabled:opacity-50 transition">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account? <Link to="/register" className="text-amber-700 font-medium hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
