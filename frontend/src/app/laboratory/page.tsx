'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UniversalNavbar } from '@/components/navigation/UniversalNavbar';
import { BatchList } from '@/components/laboratory/BatchList';
import { BatchEditor } from '@/components/laboratory/BatchEditor';
import { BatchViewer } from '@/components/laboratory/BatchViewer';
import { useMasterData } from '@/hooks/useMasterData';

type View = 'list' | 'view' | 'edit' | 'new';

interface AppState {
  currentView: View;
  selectedBatchId: string | null;
  timestamp: number;
  url: string;
}

export default function LaboratoryPage() {
  const { user, loading: authLoading } = useAuth();
  const { masterData, loading: masterDataLoading } = useMasterData();
  const router = useRouter();

  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [stateRestored, setStateRestored] = useState(false);

  // Check permissions
  useEffect(() => {
    if (!authLoading && user) {
      if (!user.is_laboratory && !user.is_manager) {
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
            setSelectedBatchId(id);
          }
          setStateRestored(true);
          return;
        }
      }

      // Try to restore from localStorage
      const saved = localStorage.getItem('suqcd_laboratory_app_state');
      if (saved) {
        const state: AppState = JSON.parse(saved);
        const age = Date.now() - state.timestamp;

        // Only restore if less than 1 hour old
        if (age < 60 * 60 * 1000) {
          setCurrentView(state.currentView);
          setSelectedBatchId(state.selectedBatchId);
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
        selectedBatchId,
        timestamp: Date.now(),
        url: window.location.hash
      };
      localStorage.setItem('suqcd_laboratory_app_state', JSON.stringify(state));

      // Update URL hash
      let hash = currentView;
      if (selectedBatchId && currentView !== 'list' && currentView !== 'new') {
        hash += '/' + selectedBatchId;
      }

      if (window.location.hash !== '#' + hash) {
        window.location.hash = hash;
      }
    } catch (error) {
      console.warn('Failed to save app state:', error);
    }
  }, [currentView, selectedBatchId, stateRestored]);

  const handleViewBatch = (batchId: string | number) => {
    setSelectedBatchId(String(batchId));
    setCurrentView('view');
  };

  const handleEditBatch = (batchId: string | number) => {
    setSelectedBatchId(String(batchId));
    setCurrentView('edit');
  };

  const handleNewBatch = () => {
    setSelectedBatchId(null);
    setCurrentView('new');
  };

  const handleBack = () => {
    setCurrentView('list');
    setSelectedBatchId(null);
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
            <p className="text-gray-600 dark:text-gray-400">Loading laboratory...</p>
          </div>
        </div>
      </div>
    );
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'list':
        return (
          <BatchList
            onViewBatch={handleViewBatch}
            onEditBatch={handleEditBatch}
            onNewBatch={handleNewBatch}
            masterData={masterData}
          />
        );
      case 'view':
        return (
          <BatchViewer
            batchId={selectedBatchId!}
            onBack={handleBack}
            masterData={masterData}
          />
        );
      case 'edit':
        return (
          <BatchEditor
            batchId={selectedBatchId!}
            onBack={handleBack}
            masterData={masterData}
          />
        );
      case 'new':
        return (
          <BatchEditor
            batchId={null}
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