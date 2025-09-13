'use client';

import { useState, useEffect } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';
import { useAuth } from '../contexts/AuthContext';
import { useMasterData } from '../hooks/useMasterData';
import ShipmentList from './components/ShipmentList';
import ShipmentEditor from './components/ShipmentEditor';
import ShipmentViewer from './components/ShipmentViewer';

// Main Shipments App Component
function ShipmentsApp() {
  const { user } = useAuth();
  const { masterData, loading } = useMasterData();
  const [currentView, setCurrentView] = useState('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);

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