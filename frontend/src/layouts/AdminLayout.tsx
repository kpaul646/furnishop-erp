import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import PremiumSidebar from '../components/PremiumSidebar';
import GlobalSearch from '../components/GlobalSearch';
import QuickActions from '../components/QuickActions';
import DarkModeToggle from '../components/DarkModeToggle';
import NotificationCenter from '../components/NotificationCenter';
import { Menu, LogOut } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarOpen(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen w-full bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      {!isMobile && !sidebarCollapsed && (
        <PremiumSidebar 
          isCollapsed={sidebarCollapsed} 
          onToggleCollapse={() => setSidebarCollapsed(true)} 
        />
      )}

      {/* Mobile Sidebar */}
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-[280px]">
            <PremiumSidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen w-full overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white/90 backdrop-blur-xl border-b border-slate-200 px-4 py-2.5 flex items-center justify-between sticky top-0 z-40 shadow-sm">
          <div className="flex items-center gap-2">
            {/* Menu button to REOPEN sidebar when collapsed */}
            {sidebarCollapsed && !isMobile && (
              <button 
                onClick={() => setSidebarCollapsed(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
                title="Open Menu"
              >
                <Menu size={20} className="text-slate-600" />
              </button>
            )}
            {/* Mobile menu button */}
            {isMobile && (
              <button 
                onClick={() => setSidebarOpen(true)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
                title="Open Menu"
              >
                <Menu size={20} className="text-slate-600" />
              </button>
            )}
            
            <div className="hidden md:block">
              <GlobalSearch />
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <QuickActions />
            <DarkModeToggle />
            <NotificationCenter />
            <button 
              onClick={() => navigate('/admin/profile')}
              className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded-lg transition"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
                {user?.email?.[0]?.toUpperCase() || 'A'}
              </div>
              <span className="hidden lg:block text-sm font-medium text-slate-700">
                {user?.email?.split('@')[0]}
              </span>
            </button>
            <button 
              onClick={() => { logout(); navigate('/login'); }} 
              className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition"
              title="Sign Out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto responsive-container">
          <div className="animate-fadeInUp max-w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
