import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import OffersPanel from './OffersPanel';

export default function PublicLayout({ children }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/">
            <Logo size="sm" />
          </Link>

          <div className="hidden md:flex items-center gap-6 text-gray-700 font-medium">
            <Link to="/" className="hover:text-amber-600 transition">Home</Link>
            <Link to="/products" className="hover:text-amber-600 transition">Products</Link>
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/account" className="hover:text-amber-600 transition">My Account</Link>
                {user.roles?.some(r => r.name === 'super_admin' || r.name === 'store_manager' || r.name === 'regional_manager') && (
                  <Link to="/admin" className="bg-gradient-to-r from-amber-600 to-amber-700 text-white px-4 py-2 rounded-lg text-sm hover:shadow-lg transition-all transform hover:scale-105">
                    Admin
                  </Link>
                )}
                <button onClick={handleSignOut} className="text-gray-400 hover:text-red-500 transition font-medium">Sign Out</button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="hover:text-amber-600 transition">Sign In</Link>
                <Link to="/register" className="bg-gradient-to-r from-amber-600 to-amber-700 text-white px-4 py-2 rounded-lg text-sm hover:shadow-lg transition-all transform hover:scale-105">
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-gray-700 font-bold">
            {mobileMenuOpen ? 'X' : 'Menu'}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t px-4 py-3 space-y-3">
            <Link to="/" className="block text-gray-700 hover:text-amber-600">Home</Link>
            <Link to="/products" className="block text-gray-700 hover:text-amber-600">Products</Link>
            {user ? (
              <>
                <Link to="/account" className="block text-gray-700 hover:text-amber-600">My Account</Link>
                <button onClick={handleSignOut} className="block text-red-500 font-medium">Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block text-amber-700 font-medium">Sign In</Link>
                <Link to="/register" className="block text-amber-700 font-medium">Sign Up</Link>
              </>
            )}
          </div>
        )}
      </nav>

      <main className="flex-1">{children}</main>
      <OffersPanel />

      <footer className="relative bg-gradient-to-b from-gray-900 to-black text-gray-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 pt-16 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div>
              <Logo size="sm" white={true} />
              <p className="text-sm text-gray-400 leading-relaxed mt-4">Kenya's premier furniture destination. Quality craftsmanship, affordable prices.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Quick Links</h4>
              <div className="space-y-2 text-sm">
                <Link to="/products" className="block text-gray-400 hover:text-amber-400 transition">Products</Link>
                <Link to="/register" className="block text-gray-400 hover:text-amber-400 transition">Create Account</Link>
                <Link to="/login" className="block text-gray-400 hover:text-amber-400 transition">Sign In</Link>
              </div>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Contact Us</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <p>Nairobi, Kenya</p>
                <p>+254 700 000 000</p>
                <p>info@furnishop.co.ke</p>
              </div>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Follow Us</h4>
              <div className="flex flex-wrap gap-3">
                {['f','I','X','T','Y','W','L'].map((icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white text-sm font-bold transition-all transform hover:scale-110 hover:shadow-lg hover:bg-amber-600">{icon}</a>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
            <p>&copy; 2026 FurniShop. All rights reserved.</p>
            <div className="flex gap-4 mt-3 md:mt-0">
              <a href="#" className="hover:text-amber-400 transition">Privacy Policy</a>
              <a href="#" className="hover:text-amber-400 transition">Terms of Service</a>
              <a href="#" className="hover:text-amber-400 transition">Return Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
