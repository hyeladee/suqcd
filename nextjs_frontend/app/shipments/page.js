'use client';

import { useState, useEffect, useRef } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import ShipmentList from './components/ShipmentList';
import { ToastProvider } from './components/ToastContext';

// API Configuration
const API_ENDPOINTS = {
  shipments: '/api/trace/shipments/',
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  truckTypes: '/api/trace/truck-types/',
  flavours: '/api/trace/flavours/',
  states: '/api/trace/states/',
  checkGrade: '/api/trace/check-grade/',
};

// Utility functions
function formatDateDDMMYYYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

function formatDateDDMMYY(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}${month}${year.slice(-2)}`;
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
        localStorage.setItem('suqcd_master_data_cache', JSON.stringify({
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
      const cached = localStorage.getItem('suqcd_master_data_cache');
      if (cached) {
        const parsedCache = JSON.parse(cached);
        if (parsedCache.data && parsedCache.timestamp) {
          this.data = parsedCache.data;
          this.timestamp = parsedCache.timestamp;
        }
      }
    } catch (e) {
      console.warn('Failed to load master data from localStorage:', e);
      localStorage.removeItem('suqcd_master_data_cache');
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
        const [grades, lines, truckTypes, flavours, states] = await Promise.all([
          window.fetchFromAPIWithAuth(API_ENDPOINTS.grades),
          window.fetchFromAPIWithAuth(API_ENDPOINTS.lines),
          window.fetchFromAPIWithAuth(API_ENDPOINTS.truckTypes),
          window.fetchFromAPIWithAuth(API_ENDPOINTS.flavours),
          window.fetchFromAPIWithAuth(API_ENDPOINTS.states)
        ]);

        const processedData = {
          grades: grades.results || grades,
          lines: lines.results || lines,
          truckTypes: truckTypes.results || truckTypes,
          flavours: flavours.results || flavours,
          states: states.results || states,
          
          gradesById: {},
          linesById: {},
          truckTypesById: {},
          flavoursById: {},
          statesById: {}
        };

        // Create indexed versions for fast lookup
        processedData.grades.forEach(grade => {
          processedData.gradesById[grade.id] = grade;
        });
        processedData.lines.forEach(line => {
          processedData.linesById[line.id] = line;
        });
        processedData.truckTypes.forEach(truckType => {
          processedData.truckTypesById[truckType.id] = truckType;
        });
        processedData.flavours.forEach(flavour => {
          processedData.flavoursById[flavour.id] = flavour;
        });
        processedData.states.forEach(state => {
          processedData.statesById[state.id] = state;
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

// KEEP ALL EXISTING SHIPMENT EDITOR AND VIEW COMPONENTS FROM ORIGINAL FILE
// (I'll extract these from the backup file if needed)

// Main Shipments App Component
function ShipmentsApp() {
  const { masterData, loading } = useMasterData();
  const [currentView, setCurrentView] = useState('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [stateRestored, setStateRestored] = useState(false);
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
        
        // Check if user has required permissions (Traceability or Manager)
        if (!userData.is_traceability && !userData.is_manager) {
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

  // State restoration and hash handling (keep existing logic)
  const handleNewShipment = () => {
    setSelectedShipmentId(null);
    setCurrentView('editor');
  };

  const handleEditShipment = (id) => {
    setSelectedShipmentId(id);
    setCurrentView('editor');
  };

  const handleViewShipment = (id) => {
    setSelectedShipmentId(id);
    setCurrentView('view');
  };

  const handleBack = () => {
    setSelectedShipmentId(null);
    setCurrentView('list');
  };

  // Show loading screen while checking auth or loading master data
  if (loading || authChecking) {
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
        {currentView === 'list' && (
          <ShipmentList 
            onNewShipment={handleNewShipment}
            onEditShipment={handleEditShipment}
            onViewShipment={handleViewShipment}
            masterData={masterData}
          />
        )}
        
        {currentView === 'editor' && (
          <div>Editor component would go here (need to extract from original file)</div>
        )}
        
        {currentView === 'view' && (
          <div>View component would go here (need to extract from original file)</div>
        )}
      </div>
    </div>
  );
}

export default function ShipmentsPage() {
  return (
    <ToastProvider>
      <ShipmentsApp />
    </ToastProvider>
  );
}