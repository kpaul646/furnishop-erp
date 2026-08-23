import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Logo from '../components/Logo';
import { ArrowRight, Mail, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8"><Logo size="md" /></div>
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          {sent ? (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} className="text-green-600" /></div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Check Your Email</h2>
              <p className="text-gray-500 mb-6">If an account exists for {email}, we have sent a reset link.</p>
              <Link to="/login" className="text-amber-700 font-bold hover:underline">Back to Sign In</Link>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-3"><Mail size={24} className="text-amber-700" /></div>
                <h2 className="text-2xl font-black text-gray-900">Forgot Password?</h2>
                <p className="text-gray-500 mt-2">Enter your email for a reset link</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}
                <div><label className="block text-sm font-bold text-gray-700 mb-2">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 outline-none" required /></div>
                <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-4 rounded-2xl font-black text-lg hover:from-amber-500 disabled:opacity-50 flex items-center justify-center gap-2">{loading ? 'Sending...' : <>Send Reset Link <ArrowRight size={20} /></>}</button>
              </form>
              <p className="text-center text-sm text-gray-500 mt-6">Remember your password? <Link to="/login" className="text-amber-700 font-bold hover:underline">Sign in</Link></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
