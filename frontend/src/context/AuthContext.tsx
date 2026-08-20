import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthState } from '../types';
import { api } from '../services/api';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  demoLogin: (role?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('recoverai_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('recoverai_token');
      if (storedToken) {
        try {
          const userData = await api.getMe();
          setUser(userData);
          setToken(storedToken);
        } catch (e) {
          console.warn('Session expired, auto logging in demo account...');
          localStorage.removeItem('recoverai_token');
          // Auto demo login for seamless presentation
          try {
            const res = await api.demoLogin('ADMIN');
            localStorage.setItem('recoverai_token', res.access_token);
            setToken(res.access_token);
            setUser({
              id: 'admin_demo',
              email: res.email,
              full_name: res.full_name,
              role: res.role,
              is_active: true,
            });
          } catch {
            setUser(null);
          }
        }
      } else {
        // Auto demo login for instantaneous demo on initial visit
        try {
          const res = await api.demoLogin('ADMIN');
          localStorage.setItem('recoverai_token', res.access_token);
          setToken(res.access_token);
          setUser({
            id: 'admin_demo',
            email: res.email,
            full_name: res.full_name,
            role: res.role,
            is_active: true,
          });
        } catch {
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.login(email, password);
      localStorage.setItem('recoverai_token', data.access_token);
      setToken(data.access_token);
      setUser({
        id: 'usr_logged_in',
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        is_active: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (role: string = 'ADMIN') => {
    setLoading(true);
    try {
      const data = await api.demoLogin(role);
      localStorage.setItem('recoverai_token', data.access_token);
      setToken(data.access_token);
      setUser({
        id: 'usr_demo',
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        is_active: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('recoverai_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        demoLogin,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
