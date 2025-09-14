'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UniversalNavbar } from '@/components/navigation/UniversalNavbar';
import { ShipmentList } from '@/components/shipments/ShipmentList';
import { ShipmentEditor } from '@/components/shipments/ShipmentEditor';
import { ShipmentViewer } from '@/components/shipments/ShipmentViewer';
import { useMasterData } from '@/hooks/useMasterData';

type View = 'list' | 'view' | 'edit' | 'new';

interface AppState {
  currentView: View;
  selectedShipmentId: string | null;
  timestamp: number;
  url: string;
}

export default function ShipmentsPage() {
  const { user, loading: authLoading } = useAuth();
  const { masterData, loading: masterDataLoading } = useMasterData();
  const router = useRouter();

  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [stateRestored, setStateRestored] = useState(false);

  // Check permissions
  useEffect(() => {
    if (!authLoading && user) {
      if (!user.is_traceability && !user.is_manager) {
        router.push('/?error=403');
        return;
      }
    }
  }, [user, authLoading, router]);

  // Restore application state from localStorage and URL hash
  useEffect(() => {
    if (stateRestored) return;

    try {
      // First try to restore from URL hash
      const hash = window.location.hash.slice(1);
      if (hash) {
        const parts = hash.split('/');
        const view = parts[0] as View;
        const id = parts[1];

        if (['list', 'view', 'edit', 'new'].includes(view)) {
          setCurrentView(view);
          if (id && view !== 'list' && view !== 'new') {
            setSelectedShipmentId(id);
          }
          setStateRestored(true);
          return;
        }
      }

      // Try to restore from localStorage
      const saved = localStorage.getItem('suqcd_shipments_app_state');
      if (saved) {
        const state: AppState = JSON.parse(saved);
        const age = Date.now() - state.timestamp;

        // Only restore if less than 1 hour old
        if (age < 60 * 60 * 1000) {
          setCurrentView(state.currentView);
          setSelectedShipmentId(state.selectedShipmentId);
        }
      }
    } catch (error) {
      console.warn('Failed to restore app state:', error);
    }

    setStateRestored(true);
  }, [stateRestored]);

  // Save application state to localStorage and update URL hash
  useEffect(() => {
    if (!stateRestored) return;

    try {
      const state: AppState = {
        currentView,
        selectedShipmentId,
        timestamp: Date.now(),
        url: window.location.hash
      };
      localStorage.setItem('suqcd_shipments_app_state', JSON.stringify(state));

      // Update URL hash
      let hash = currentView;
      if (selectedShipmentId && currentView !== 'list' && currentView !== 'new') {
        hash += '/' + selectedShipmentId;
      }

      if (window.location.hash !== '#' + hash) {
        window.location.hash = hash;
      }
    } catch (error) {
      console.warn('Failed to save app state:', error);
    }
  }, [currentView, selectedShipmentId, stateRestored]);

  const handleViewShipment = (shipmentId: string | number) => {
    setSelectedShipmentId(String(shipmentId));
    setCurrentView('view');
  };

  const handleEditShipment = (shipmentId: string | number) => {
    setSelectedShipmentId(String(shipmentId));
    setCurrentView('edit');
  };

  const handleNewShipment = () => {
    setSelectedShipmentId(null);
    setCurrentView('new');
  };

  const handleBack = () => {
    setCurrentView('list');
    setSelectedShipmentId(null);
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <UniversalNavbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (masterDataLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <UniversalNavbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading shipments...</p>
          </div>
        </div>
      </div>
    );
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'list':
        return (
          <ShipmentList
            onViewShipment={handleViewShipment}
            onEditShipment={handleEditShipment}
            onNewShipment={handleNewShipment}
            masterData={masterData}
          />
        );
      case 'view':
        return (
          <ShipmentViewer
            shipmentId={selectedShipmentId!}
            onBack={handleBack}
            masterData={masterData}
          />
        );
      case 'edit':
        return (
          <ShipmentEditor
            shipmentId={selectedShipmentId!}
            onBack={handleBack}
            masterData={masterData}
          />
        );
      case 'new':
        return (
          <ShipmentEditor
            shipmentId={null}
            onBack={handleBack}
            masterData={masterData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <UniversalNavbar />
      <div className="pt-4">
        {renderCurrentView()}
      </div>
    </div>
  );
}