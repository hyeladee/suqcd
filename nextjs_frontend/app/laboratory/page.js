'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { fetchFromAPIWithAuth } from '../../lib/api';
import { formatDateTime, formatDate } from '../../lib/utils';
import HourlyAnalysisCard from '../../components/laboratory/HourlyAnalysisCard';
import BatchEditor from '../../components/laboratory/BatchEditor';
import BatchList from '../../components/laboratory/BatchList';

// API Configuration
const API_ENDPOINTS = {
  batches: '/api/lab/batches/',
  hourlyAnalysis: '/api/lab/hourly-analysis/',
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  flavours: '/api/trace/flavours/',
};

// Custom hook for API data
function useAPIData() {
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    flavours: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [gradesRes, linesRes, flavoursRes] = await Promise.all([
          fetchFromAPIWithAuth(API_ENDPOINTS.grades),
          fetchFromAPIWithAuth(API_ENDPOINTS.lines),
          fetchFromAPIWithAuth(API_ENDPOINTS.flavours)
        ]);

        setMasterData({
          grades: gradesRes.results || [],
          lines: linesRes.results || [],
          flavours: flavoursRes.results || []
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
export default function LaboratoryApp() {
  const [currentView, setCurrentView] = useState('list');
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const { masterData, loading } = useAPIData();

  // Handle URL hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash.startsWith('edit/')) {
        const id = hash.split('/')[1];
        setSelectedBatchId(parseInt(id));
        setCurrentView('editor');
      } else if (hash === 'new') {
        setSelectedBatchId(null);
        setCurrentView('editor');
      } else {
        setCurrentView('list');
        setSelectedBatchId(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNewBatch = () => {
    window.location.hash = '#new';
  };

  const handleEditBatch = (id) => {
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
        <BatchList
          onEditBatch={handleEditBatch}
          onNewBatch={handleNewBatch}
          masterData={masterData}
        />
      ) : (
        <BatchEditor
          batchId={selectedBatchId}
          onBack={handleBack}
          masterData={masterData}
        />
      )}
    </>
  );
}