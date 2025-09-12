'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { 
  loginUser, 
  signupUser, 
  logoutUser, 
  getCurrentUser, 
  isAuthenticated,
  getAuthTokens 
} from '../utils/auth.js';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async (suppressErrors = false) => {
    try {
      const isAuth = await isAuthenticated(suppressErrors);
      if (isAuth) {
        const response = await getCurrentUser(suppressErrors);
        setUser(response.user);
        return response.user;
      } else {
        setUser(null);
        return null;
      }
    } catch (error) {
      if (!suppressErrors) {
        console.error('Auth check failed:', error);
      }
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      await checkAuth(true); // Suppress errors on initial check
      setLoading(false);
    };

    initAuth();

    // Listen for auth events
    const handleLogin = (event) => {
      setUser(event.detail);
    };

    const handleLogout = () => {
      setUser(null);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('auth:login', handleLogin);
      window.addEventListener('auth:logout', handleLogout);

      return () => {
        window.removeEventListener('auth:login', handleLogin);
        window.removeEventListener('auth:logout', handleLogout);
      };
    }
  }, []);

  const login = async (username, password) => {
    const response = await loginUser(username, password);
    setUser(response.user);
    return response;
  };

  const signup = async (userData) => {
    const response = await signupUser(userData);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    checkAuth,
    isAuthenticated: () => isAuthenticated(),
    getTokens: getAuthTokens
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}