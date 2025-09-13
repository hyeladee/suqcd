'use client';

import { useState, useEffect } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import { useAuth } from '../contexts/AuthContext';
import { useMasterData } from '../hooks/useMasterData';
import ShipmentList from './components/ShipmentList';
import ShipmentEditor from './components/ShipmentEditor';
import ShipmentViewer from './components/ShipmentViewer';

// App state persistence utilities
const APP_STATE_KEY = 'suqcd_shipments_app_state';

function saveAppState(view, shipmentId) {
    try {
        const state = {
            currentView: view,
            selectedShipmentId: shipmentId,
            timestamp: Date.now(),
            url: window.location.hash
        };
        localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
    } catch (e) {
        console.warn('Failed to save app state:', e);
    }
}

function loadAppState() {
    try {
        const saved = localStorage.getItem(APP_STATE_KEY);
        if (saved) {
            const state = JSON.parse(saved);
            // Only restore if less than 1 hour old
            if (state.timestamp && (Date.now() - state.timestamp < 60 * 60 * 1000)) {
                return state;
            }
        }
    } catch (e) {
        console.warn('Failed to load app state:', e);
        localStorage.removeItem(APP_STATE_KEY);
    }
    return null;
}

// Cleanup old drafts on app start
function cleanupOldDrafts() {
    try {
        const drafts = JSON.parse(localStorage.getItem('shipmentDrafts') || '[]');
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        const cleaned = drafts.filter(draft => {
            const lastModified = new Date(draft.lastModified || draft.updated_at || 0);
            return lastModified > oneWeekAgo;
        });
        
        if (cleaned.length !== drafts.length) {
            localStorage.setItem('shipmentDrafts', JSON.stringify(cleaned));
            console.log(`Cleaned up ${drafts.length - cleaned.length} old drafts`);
        }
    } catch (error) {
        console.error('Error cleaning up drafts:', error);
    }
}

// Main Shipments App Component
function ShipmentsApp() {
  const { user } = useAuth();
  const { masterData, loading } = useMasterData();
  const [currentView, setCurrentView] = useState('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [stateRestored, setStateRestored] = useState(false);

  // Cleanup old drafts on component mount
  useEffect(() => {
    cleanupOldDrafts();
  }, []);

  // Restore state from localStorage on first load
  useEffect(() => {
    if (!stateRestored && !loading) {
      const savedState = loadAppState();
      if (savedState && savedState.url === window.location.hash) {
        setCurrentView(savedState.currentView);
        setSelectedShipmentId(savedState.selectedShipmentId);
        console.log('Restored app state from localStorage:', savedState);
      }
      setStateRestored(true);
    }
  }, [loading, stateRestored]);

  // Handle URL hash routing exactly like React frontend
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1); // Remove #
      let newView = 'list';
      let newShipmentId = null;
      
      if (hash === '') {
        newView = 'list';
        newShipmentId = null;
      } else if (hash === 'new') {
        newView = 'editor';
        newShipmentId = null;
      } else if (hash.startsWith('edit/')) {
        const id = hash.replace('edit/', '');
        newView = 'editor';
        newShipmentId = id;
      } else if (hash.startsWith('view/')) {
        const id = hash.replace('view/', '');
        newView = 'view';
        newShipmentId = id;
      } else {
        newView = 'list';
        newShipmentId = null;
      }
      
      setCurrentView(newView);
      setSelectedShipmentId(newShipmentId);
      
      // Save state to localStorage
      saveAppState(newView, newShipmentId);
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNewShipment = () => {
    window.location.hash = '#new';
  };

  const handleEditShipment = (id) => {
    window.location.hash = `#edit/${id}`;
  };

  const handleViewShipment = (id) => {
    window.location.hash = `#view/${id}`;
  };

  const handleBack = () => {
    window.location.hash = '';
  };

  // Check user permissions
  const hasPermission = user && (user.is_manager || user.is_traceability);

  // Redirect if no permission
  useEffect(() => {
    if (user && !hasPermission) {
      window.location.href = '/?error=403';
    }
  }, [user, hasPermission]);

  // Show loading screen while loading master data
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading master data...</p>
        </div>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400">Checking permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Universal Navbar */}
      <UniversalNavbar showNavbar={true} />
      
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
          <ShipmentEditor
            shipmentId={selectedShipmentId}
            onBack={handleBack}
            masterData={masterData}
          />
        )}
        
        {currentView === 'view' && (
          <ShipmentViewer
            shipmentId={selectedShipmentId}
            onBack={handleBack}
            onEdit={handleEditShipment}
            masterData={masterData}
          />
        )}
      </div>
    </div>
  );
}

export default function ShipmentsPage() {
  return <ShipmentsApp />;
}