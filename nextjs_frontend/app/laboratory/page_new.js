'use client';

import { useState, useEffect } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import LaboratoryList from './components/LaboratoryList';
import { ToastProvider } from './components/ToastContext';

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/trace/batches/',
  flavours: '/api/trace/flavours/',
  grades: '/api/trace/grades/',
};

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
        const parsedCache = JSON.parse(cached);
        if (parsedCache.data && parsedCache.timestamp) {
          this.data = parsedCache.data;
          this.timestamp = parsedCache.timestamp;
        }
      }
    } catch (e) {
      console.warn('Failed to load master data from localStorage:', e);
      localStorage.removeItem('suqcd_lab_master_data_cache');
    }
  }
};

// Custom hook for master data
function useMasterData() {
  const [masterData, setMasterData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMasterData();
  }, []);

  const loadMasterData = async () => {
    // Try to load from cache first
    masterDataCache.load();
    if (masterDataCache.isValid()) {
      setMasterData(masterDataCache.data);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    try {
      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const [flavours, grades] = await Promise.all([
          window.fetchFromAPIWithAuth(API_ENDPOINTS.flavours),
          window.fetchFromAPIWithAuth(API_ENDPOINTS.grades)
        ]);

        const processedData = {
          flavours: flavours.results || flavours,
          grades: grades.results || grades,
          
          flavoursById: {},
          gradesById: {}
        };

        // Create indexed versions for fast lookup
        processedData.flavours.forEach(flavour => {
          processedData.flavoursById[flavour.id] = flavour;
        });
        processedData.grades.forEach(grade => {
          processedData.gradesById[grade.id] = grade;
        });

        setMasterData(processedData);
        
        // Cache the data
        masterDataCache.data = processedData;
        masterDataCache.timestamp = Date.now();
        masterDataCache.save();
      }
    } catch (error) {
      console.error('Failed to load master data:', error);
    } finally {
      setLoading(false);
    }
  };

  return { masterData, loading };
}

// Main Laboratory App Component
function LaboratoryApp() {
  const { masterData, loading } = useMasterData();
  const [currentView, setCurrentView] = useState('list');
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Check authentication and authorization
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Wait for globals to be ready
        const waitForGlobals = () => {
          return new Promise((resolve) => {
            const checkGlobals = () => {
              if (typeof window !== 'undefined' && window.SUQCD_AUTH) {
                resolve();
              } else {
                setTimeout(checkGlobals, 50);
              }
            };
            checkGlobals();
          });
        };

        await waitForGlobals();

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

  const handleNewBatch = () => {
    setSelectedBatchId(null);
    setCurrentView('editor');
  };

  const handleEditBatch = (id) => {
    setSelectedBatchId(id);
    setCurrentView('editor');
  };

  const handleViewBatch = (id) => {
    setSelectedBatchId(id);
    setCurrentView('view');
  };

  const handleBack = () => {
    setSelectedBatchId(null);
    setCurrentView('list');
  };

  // Show loading screen while checking auth or loading master data
  if (loading || authChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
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
        {currentView === 'list' && (
          <LaboratoryList 
            onNewBatch={handleNewBatch}
            onEditBatch={handleEditBatch}
            onViewBatch={handleViewBatch}
            masterData={masterData}
          />
        )}
        
        {currentView === 'editor' && (
          <div>Batch Editor component would go here (need to extract from original file)</div>
        )}
        
        {currentView === 'view' && (
          <div>Batch View component would go here (need to extract from original file)</div>
        )}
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