import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-700 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (adminOnly) {
    const isAdmin = user.roles?.some(r => 
      r.name === 'super_admin' || r.name === 'store_manager' || 
      r.name === 'regional_manager' || r.name === 'sales_associate'
    );
    if (!isAdmin) return <Navigate to="/account" replace />;
  }

  return children;
}
