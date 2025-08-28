'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { fetchFromAPIWithAuthWithAuth } from '../../lib/api';
import { formatDateDDMMYYYY } from '../../lib/utils';
import PalletCard from '../../components/shipments/PalletCard';
import ShipmentEditor from '../../components/shipments/ShipmentEditor';
import ShipmentList from '../../components/shipments/ShipmentList';
import ViewShipment from '../../components/shipments/ViewShipment';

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

// Custom hook for API data
function useAPIData() {
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    truckTypes: [],
    flavours: [],
    states: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [gradesRes, linesRes, truckTypesRes, flavoursRes, statesRes] = await Promise.all([
          fetchFromAPIWithAuth(API_ENDPOINTS.grades),
          fetchFromAPIWithAuth(API_ENDPOINTS.lines),
          fetchFromAPIWithAuth(API_ENDPOINTS.truckTypes),
          fetchFromAPIWithAuth(API_ENDPOINTS.flavours),
          fetchFromAPIWithAuth(API_ENDPOINTS.states)
        ]);

        const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

        setMasterData({
          grades: normalize(gradesRes),
          lines: normalize(linesRes),
          truckTypes: normalize(truckTypesRes),
          flavours: normalize(flavoursRes),
          states: normalize(statesRes)
        });
      } catch (error) {
        console.error('Failed to load master data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMasterData();
  }, []);

  return { masterData, loading };
}

// Main App Component
export default function ShipmentsApp() {
  const [currentView, setCurrentView] = useState('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const { masterData, loading } = useAPIData();

  // Handle URL hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash.startsWith('edit/')) {
        const id = hash.split('/')[1];
        const numericId = parseInt(id);
        setSelectedShipmentId(isNaN(numericId) ? id : numericId);
        setCurrentView('editor');
      } else if (hash.startsWith('view/')) {
        const id = hash.split('/')[1];
        setSelectedShipmentId(isNaN(parseInt(id)) ? id : parseInt(id));
        setCurrentView('view');
      } else if (hash === 'new') {
        setSelectedShipmentId(null);
        setCurrentView('editor');
      } else {
        setCurrentView('list');
        setSelectedShipmentId(null);
      }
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

  const handleBack = () => {
    window.location.hash = '';
  };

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

  return (
    <>
      {currentView === 'list' ? (
        <ShipmentList
          onViewShipment={(id) => { window.location.hash = `#view/${id}`; }}
          onEditShipment={handleEditShipment}
          onNewShipment={handleNewShipment}
          masterData={masterData}
        />
      ) : currentView === 'editor' ? (
        <ShipmentEditor
          shipmentId={selectedShipmentId}
          onBack={handleBack}
          masterData={masterData}
        />
      ) : (
        <ViewShipment
          shipmentId={selectedShipmentId}
          onBack={handleBack}
          masterData={masterData}
        />
      )}
    </>
  );
}