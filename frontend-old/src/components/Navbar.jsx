import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Navbar() {
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/">
          <Logo size="sm" />
        </Link>
        <div className="flex gap-6 text-gray-700 font-medium">
          <Link to="/" className="hover:text-amber-600 transition">Home</Link>
          <Link to="/products" className="hover:text-amber-600 transition">Products</Link>
          <Link to="/stores" className="hover:text-amber-600 transition">Stores</Link>
          <Link to="/login" className="hover:text-amber-600 transition">Login</Link>
        </div>
      </div>
    </nav>
  );
}
