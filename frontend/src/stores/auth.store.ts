import { create } from 'zustand';
import api from '../services/api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<string>;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isAdmin: false,

  login: async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, user } = res.data;
    localStorage.setItem('token', accessToken);
    
    const isAdminUser = user?.roles?.some((r: any) => 
      ['super_admin', 'store_manager', 'regional_manager', 'sales_associate'].includes(r.name || r)
    );
    
    set({ user, isAuthenticated: true, isAdmin: isAdminUser });
    return isAdminUser ? '/admin' : '/shop';
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, isAuthenticated: false, isAdmin: false });
  },

  fetchUser: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        set({ isLoading: false });
        return;
      }
      const res = await api.get('/auth/me');
      const userData = res.data.user || res.data;
      const isAdminUser = userData?.roles?.some((r: any) => 
        ['super_admin', 'store_manager', 'regional_manager', 'sales_associate'].includes(r.name || r)
      );
      set({ user: userData, isAuthenticated: true, isAdmin: isAdminUser, isLoading: false });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
    }
  },
}));
