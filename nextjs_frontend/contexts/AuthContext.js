'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser, loginUser, signupUser, logoutUser, isAuthenticated } from '../lib/api';

const AuthContext = createContext({});

// Helper function to add role flags for compatibility with original frontend
function addRoleFlags(user) {
  if (!user) return null;
  return {
    ...user,
    is_manager: user.groups?.includes('Manager') || false,
    is_laboratory: user.groups?.includes('Laboratory') || false,
    is_traceability: user.groups?.includes('Traceability') || false
  };
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  // Initialize authentication state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const authenticated = await isAuthenticated(true);
        setIsAuth(authenticated);
        
        if (authenticated) {
          const userProfile = await getCurrentUser(true);
          setUser(addRoleFlags(userProfile));
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
        setUser(null);
        setIsAuth(false);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Listen for auth events
  useEffect(() => {
    const handleAuthLogin = (event) => {
      setUser(addRoleFlags(event.detail));
      setIsAuth(true);
    };

    const handleAuthLogout = () => {
      setUser(null);
      setIsAuth(false);
    };

    window.addEventListener('auth:login', handleAuthLogin);
    window.addEventListener('auth:logout', handleAuthLogout);

    return () => {
      window.removeEventListener('auth:login', handleAuthLogin);
      window.removeEventListener('auth:logout', handleAuthLogout);
    };
  }, []);

  const login = async (username, password) => {
    const response = await loginUser(username, password);
    setUser(addRoleFlags(response.user));
    setIsAuth(true);
    return response;
  };

  const signup = async (userData) => {
    const response = await signupUser(userData);
    setUser(addRoleFlags(response.user));
    setIsAuth(true);
    return response;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setIsAuth(false);
  };

  const value = {
    user,
    loading,
    isAuthenticated: isAuth,
    login,
    signup,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}