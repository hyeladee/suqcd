'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, getCurrentUser, loginUser, logoutUser, signupUser, isAuthenticated } from '@/lib/api';
import { useToast } from '@/components/ui/SimpleToast';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signup: (userData: {
    username: string;
    password: string;
    email: string;
    first_name?: string;
    last_name?: string;
  }) => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const isAuth = await isAuthenticated(true);
        if (isAuth) {
          const response = await getCurrentUser(true);
          setUser(response.user);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();

    // Listen for auth events
    const handleLogin = (event: CustomEvent) => {
      setUser(event.detail);
    };

    const handleLogout = () => {
      setUser(null);
    };

    const loginListener = (event: any) => handleLogin(event as CustomEvent);
    const logoutListener = () => handleLogout();

    if (typeof window !== 'undefined') {
      window.addEventListener('auth:login', loginListener);
      window.addEventListener('auth:logout', logoutListener);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('auth:login', loginListener);
        window.removeEventListener('auth:logout', logoutListener);
      }
    };
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await loginUser(username, password);
      setUser(response.user);
      showToast('Successfully logged in', 'success');
    } catch (error) {
      console.error('Login error:', error);
      showToast((error as Error).message, 'error');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
      showToast('Successfully logged out', 'success');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout API call fails, clear local state
      setUser(null);
    }
  };

  const signup = async (userData: {
    username: string;
    password: string;
    email: string;
    first_name?: string;
    last_name?: string;
  }) => {
    try {
      const response = await signupUser(userData);
      setUser(response.user);
      showToast('Account created successfully', 'success');
    } catch (error) {
      console.error('Signup error:', error);
      showToast((error as Error).message, 'error');
      throw error;
    }
  };

  const checkAuth = async (): Promise<boolean> => {
    try {
      const isAuth = await isAuthenticated(true);
      if (isAuth && !user) {
        const response = await getCurrentUser(true);
        setUser(response.user);
      } else if (!isAuth && user) {
        setUser(null);
      }
      return isAuth;
    } catch (error) {
      setUser(null);
      return false;
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    signup,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}