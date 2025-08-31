'use client';

import { useState, useEffect, createContext, useContext } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
  hourlyAnalysis: '/api/lab/hourly-analysis/',
  flavours: '/api/trace/flavours/',
  lines: '/api/trace/lines/',
  grades: '/api/trace/grades/',
  checkExpiry: '/api/trace/check-expiry/',
};

// Toast Context
const ToastContext = createContext();

function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-20 right-4 z-[9999] space-y-2">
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
    </ToastContext.Provider>
  );
}

// Utility functions
function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function formatDateDDMMMYYYY(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = date.getDate().toString().padStart(2, '0');
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

// Enhanced cache for master data with localStorage persistence
const masterDataCache = {
  data: null,
  timestamp: null,
  
  isValid: function() {
    return this.data && this.timestamp && (Date.now() - this.timestamp < 60 * 60 * 1000); // 1 hour
  },
  
  save: function() {
    if (this.data && this.timestamp) {
      try {
        localStorage.setItem('suqcd_lab_master_data_cache', JSON.stringify({
          data: this.data,
          timestamp: this.timestamp
        }));
      } catch (e) {
        console.warn('Failed to save master data to localStorage:', e);
      }
    }
  },
  
  load: function() {
    try {
      const cached = localStorage.getItem('suqcd_lab_master_data_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.data && parsed.timestamp && (Date.now() - parsed.timestamp < 60 * 60 * 1000)) {
          this.data = parsed.data;
          this.timestamp = parsed.timestamp;
          return true;
        }
      }
    } catch (e) {
      console.warn('Failed to load master data from localStorage:', e);
      localStorage.removeItem('suqcd_lab_master_data_cache');
    }
    return false;
  },
  
  clear: function() {
    this.data = null;
    this.timestamp = null;
    localStorage.removeItem('suqcd_lab_master_data_cache');
  }
};

// Custom hook for master data with caching
function useMasterData() {
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    flavours: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        // Check localStorage cache first
        if (masterDataCache.load() && masterDataCache.isValid()) {
          setMasterData(masterDataCache.data);
          setLoading(false);
          return;
        }

        if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
          const [gradesRes, linesRes, flavoursRes] = await Promise.all([
            window.fetchFromAPIWithAuth(API_ENDPOINTS.grades),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.lines),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.flavours)
          ]);

          const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

          const normalizedGrades = normalize(gradesRes);
          const normalizedLines = normalize(linesRes);
          const normalizedFlavours = normalize(flavoursRes);

          const processedData = {
            grades: normalizedGrades,
            lines: normalizedLines,
            flavours: normalizedFlavours,
            // Create lookup objects for direct access
            gradesById: normalizedGrades.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            linesById: normalizedLines.reduce((acc, item) => { acc[item.id] = item; return acc; }, {}),
            flavoursById: normalizedFlavours.reduce((acc, item) => { acc[item.id] = item; return acc; }, {})
          };
          
          // Cache the data in memory and localStorage
          masterDataCache.data = processedData;
          masterDataCache.timestamp = Date.now();
          masterDataCache.save();
          
          setMasterData(processedData);
        }
      } catch (error) {
        console.error('Failed to load master data:', error);
        if (typeof window !== 'undefined' && window.showGlobalApiError) {
          window.showGlobalApiError('Failed to load master data');
        }
      } finally {
        setLoading(false);
      }
    };

    loadMasterData();
  }, []);

  return { masterData, loading };
}

// Main Laboratory App Component
function LaboratoryApp() {
  const { masterData, loading } = useMasterData();
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Check authentication and authorization
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (typeof window !== 'undefined' && window.SUQCD_AUTH) {
          const isAuth = await window.SUQCD_AUTH.isAuthenticated();
          if (!isAuth) {
            window.location.href = '/login/';
            return;
          }

          const response = await window.SUQCD_AUTH.getCurrentUser();
          const userData = response.user;
          
          // Check if user has required permissions (Laboratory or Manager)
          if (!userData.is_laboratory && !userData.is_manager) {
            window.location.href = '/?error=403';
            return;
          }
          
          setUser(userData);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/login/';
        return;
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuth();

    // Listen for logout events
    const handleLogout = () => {
      window.location.href = '/login/';
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('auth:logout', handleLogout);
      return () => window.removeEventListener('auth:logout', handleLogout);
    }
  }, []);

  if (authChecking || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            {authChecking ? 'Checking permissions...' : 'Loading master data...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Universal Navbar */}
      <UniversalNavbar user={user} showNavbar={true} />
      
      {/* Main content */}
      <div className="pt-4">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-3xl">🧪</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
              Laboratory Analysis
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
              This is a simplified version of the laboratory page. The full implementation requires complex batch management and hourly analysis features.
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <p><strong>Features to be implemented:</strong></p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Batch creation and management</li>
                <li>Hourly analysis entry forms</li>
                <li>Lab test results tracking</li>
                <li>Quality control metrics</li>
                <li>Analysis reporting and export</li>
                <li>Batch expiry calculations</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LaboratoryPage() {
  return (
    <ToastProvider>
      <LaboratoryApp />
    </ToastProvider>
  );
}