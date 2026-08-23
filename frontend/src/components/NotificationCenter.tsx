import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle, AlertTriangle, Info, X, Package, ShoppingCart, DollarSign, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try {
        const res = await api.get('/user/notifications');
        return res.data.data?.notifications || [];
      } catch (error) {
        return [];
      }
    },
    refetchInterval: 30000,
  });

  const notifications = notificationsData || [];
  const unreadCount = notifications.filter((n: any) => !n.is_read).length;

  const getIcon = (type: string) => {
    const icons: any = {
      order: <ShoppingCart size={16} className="text-blue-600" />,
      stock: <Package size={16} className="text-orange-600" />,
      payment: <DollarSign size={16} className="text-green-600" />,
      alert: <AlertTriangle size={16} className="text-red-600" />,
      user: <Users size={16} className="text-purple-600" />,
    };
    return icons[type] || <Info size={16} className="text-slate-600" />;
  };

  const getBgColor = (type: string) => {
    const colors: any = {
      order: 'bg-blue-50',
      stock: 'bg-orange-50',
      payment: 'bg-green-50',
      alert: 'bg-red-50',
      user: 'bg-purple-50',
    };
    return colors[type] || 'bg-slate-50';
  };

  return (
    <div ref={dropdownRef} className="relative z-[9999]">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="relative p-2 rounded-lg hover:bg-slate-100 transition"
      >
        <Bell size={20} className="text-slate-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop to catch outside clicks */}
          <div className="fixed inset-0 z-[9998]" onClick={() => setIsOpen(false)} />
          
          {/* Dropdown */}
          <div className="fixed right-4 top-16 w-[400px] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-[9999] modal-animation">
            {/* Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50">
              <h3 className="font-bold text-slate-800">Notifications</h3>
              {unreadCount > 0 && (
                <span className="text-xs text-blue-600 font-semibold">{unreadCount} unread</span>
              )}
            </div>

            {/* Notifications List */}
            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="text-center py-12">
                  <Bell size={48} className="text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 text-sm">No notifications</p>
                </div>
              ) : (
                notifications.map((notification: any) => (
                  <div
                    key={notification.id}
                    className={'p-4 border-b border-slate-100 transition hover:bg-slate-50 cursor-pointer ' + (!notification.is_read ? 'bg-blue-50/30' : '')}
                  >
                    <div className="flex gap-3">
                      <div className={'p-2 rounded-lg ' + getBgColor(notification.type)}>
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-slate-800">{notification.title}</p>
                          {!notification.is_read && (
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{notification.message}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {notification.created_at ? new Date(notification.created_at).toLocaleString() : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 text-center border-t border-slate-200">
              <button className="text-xs text-blue-600 font-semibold hover:underline">
                Mark all as read
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
