import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

const menuItems = [
  { path: '/admin', label: 'Dashboard', icon: 'D' },
  { path: '/admin/products', label: 'Products', icon: 'P' },
  { path: '/admin/orders', label: 'Orders', icon: 'O' },
  { path: '/admin/adverts', label: 'Adverts', icon: 'A' },
  { path: '/admin/analytics', label: 'Analytics', icon: 'S' },
  { path: '/admin/users', label: 'Users', icon: 'U' },
];

export default function AdminLayout({ children }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { signOut(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={'fixed lg:static inset-y-0 left-0 z-50 w-72 bg-gray-900 text-white transform transition-transform duration-200 ' + (sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <Link to="/admin" className="flex items-center gap-3">
              <span className="text-3xl">S</span>
              <div><h1 className="text-xl font-bold">FurniAdmin</h1><p className="text-xs text-gray-400">Management Console</p></div>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">X</button>
          </div>
          <nav className="space-y-1">
            {menuItems.map(item => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} onClick={() => setSidebarOpen(false)}
                  className={'flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ' + (isActive ? 'bg-amber-700 text-white shadow-lg' : 'text-gray-300 hover:bg-gray-800 hover:text-white')}>
                  <span>{item.icon}</span><span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-amber-700 flex items-center justify-center font-bold text-white">{user?.email?.[0]?.toUpperCase() || 'A'}</div>
            <div className="flex-1 min-w-0"><p className="text-sm font-medium text-white truncate">{user?.email || 'Admin'}</p><p className="text-xs text-gray-400">Administrator</p></div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg text-sm transition">Sign Out</button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center lg:justify-end sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600 mr-4">Menu</button>
          <div className="flex items-center gap-4">
            <div className="text-right"><p className="text-sm font-medium text-gray-900">{user?.email}</p><p className="text-xs text-gray-500">Admin</p></div>
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center font-bold text-amber-700">{user?.email?.[0]?.toUpperCase() || 'A'}</div>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
