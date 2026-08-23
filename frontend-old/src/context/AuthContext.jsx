import { createContext, useContext, useState, useEffect } from 'react';
import { login, logout, getMe, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const res = await getMe();
      setUser(res.data.user || res.data);
    } catch {
      localStorage.removeItem('token');
      setAuthToken(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    const res = await login({ email, password });
    const accessToken = res.data?.accessToken || res.accessToken;
    const userData = res.data?.user || res.user;
    localStorage.setItem('token', accessToken);
    setAuthToken(accessToken);
    setUser(userData);
    return { user: userData };
  };

  const signOut = () => {
    logout().catch(() => {});
    localStorage.removeItem('token');
    setAuthToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
