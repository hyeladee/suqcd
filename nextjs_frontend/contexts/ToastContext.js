'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const ToastContext = createContext({});

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [globalToast, setGlobalToast] = useState(null);

  const showToast = (message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    const newToast = { id, message, type };
    
    setToasts(prev => [...prev, newToast]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  };

  const showGlobalToast = (message, isSuccess, duration = 5000) => {
    const newToast = { message, isSuccess, id: Date.now() };
    setGlobalToast(newToast);
    
    setTimeout(() => {
      setGlobalToast(null);
    }, duration);
  };

  const hideGlobalToast = () => {
    setGlobalToast(null);
  };

  // Set up global error functions for API
  useEffect(() => {
    window.showGlobalApiError = (message) => showGlobalToast(message, false);
    window.showGlobalApiSuccess = (message) => showGlobalToast(message, true);
    
    return () => {
      delete window.showGlobalApiError;
      delete window.showGlobalApiSuccess;
    };
  }, []);

  const value = {
    showToast,
    showGlobalToast,
    hideGlobalToast,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      
      {/* Local Toasts */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`animate-slide-in px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 text-white ${
              toast.type === 'success' ? 'bg-green-500' :
              toast.type === 'error' ? 'bg-red-500' :
              toast.type === 'warning' ? 'bg-amber-500' :
              'bg-blue-500'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Global API Status Toast */}
      {globalToast && (
        <div className="fixed top-20 right-4 z-[9999] px-4 py-3 rounded-lg shadow-lg text-white">
          <div className={`flex items-center gap-2 ${globalToast.isSuccess ? 'bg-green-600' : 'bg-red-600'} rounded-lg px-4 py-3`}>
            <span>{globalToast.message}</span>
            <button 
              onClick={hideGlobalToast}
              className="ml-2 text-white hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}