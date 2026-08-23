import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import Logo from '../components/Logo';
import { ArrowRight, CheckCircle, Lock } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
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
          {success ? (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} className="text-green-600" /></div>
              <h2 className="text-2xl font-black text-gray-900 mb-2">Password Reset!</h2>
              <p className="text-gray-500 mb-6">Your password has been changed.</p>
              <Link to="/login" className="inline-flex items-center gap-2 bg-amber-700 text-white px-6 py-3 rounded-xl font-bold hover:bg-amber-800"><ArrowRight size={18} /> Sign In</Link>
            </div>
          ) : (
            <>
              <div className="text-center mb-6"><div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-3"><Lock size={24} className="text-amber-700" /></div><h2 className="text-2xl font-black text-gray-900">Reset Password</h2><p className="text-gray-500 mt-2">Enter your new password</p></div>
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}
                <div><label className="block text-sm font-bold text-gray-700 mb-2">New Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 12 characters" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-2xl focus:border-amber-500 outline-none" required /></div>
                <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2">{loading ? 'Resetting...' : <>Reset Password <ArrowRight size={20} /></>}</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
