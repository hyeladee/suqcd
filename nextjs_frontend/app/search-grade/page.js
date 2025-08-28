'use client';

import { useState, useEffect } from 'react';
import { fetchFromAPIWithAuth } from '../../lib/api';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

export default function CheckGradePage() {
  const { showToast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [masterData, setMasterData] = useState({
    grades: [],
    lines: [],
    flavours: []
  });
  const [masterLoading, setMasterLoading] = useState(true);
  const [authChecking, setAuthChecking] = useState(true);
  
  // Form state
  const [flavour, setFlavour] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [productionDate, setProductionDate] = useState('');
  const [productionTime, setProductionTime] = useState('');
  
  // Result state
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (!isAuthenticated) {
          window.location.href = '/login';
          return;
        }
        setAuthChecking(false);
      } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/login';
        return;
      }
    };

    checkAuth();
  }, [isAuthenticated]);

  useEffect(() => {
    loadMasterData();
  }, []);

  const loadMasterData = async () => {
    try {
      const [gradesRes, linesRes, flavoursRes] = await Promise.all([
        fetchFromAPIWithAuth('/api/trace/grades/'),
        fetchFromAPIWithAuth('/api/trace/lines/'),
        fetchFromAPIWithAuth('/api/trace/flavours/')
      ]);

      const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

      setMasterData({
        grades: normalize(gradesRes),
        lines: normalize(linesRes),
        flavours: normalize(flavoursRes)
      });
    } catch (error) {
      console.error('Failed to load master data:', error);
      showToast('Failed to load master data', 'error');
    } finally {
      setMasterLoading(false);
    }
  };

  // Auto-check grade when all fields are filled
  useEffect(() => {
    if (flavour && batchNumber && productionDate && productionTime && !checking) {
      checkGrade();
    } else if (!flavour || !batchNumber || !productionDate || !productionTime) {
      setResult(null);
    }
  }, [flavour, batchNumber, productionDate, productionTime]);

  const checkGrade = async () => {
    if (!flavour || !batchNumber || !productionDate || !productionTime) {
      setResult(null);
      return;
    }

    setChecking(true);
    try {
      const time = productionTime && productionTime.length === 5 ? `${productionTime}:00` : productionTime;
      const params = new URLSearchParams({
        flavour_id: String(parseInt(flavour)),
        batch_number: batchNumber.toUpperCase(),
        date: productionDate,
        time: time
      });

      const response = await fetchFromAPIWithAuth(`/api/trace/check-grade/?${params.toString()}`, {
        suppressGlobalError: true
      });

      if (response && response.grade) {
        setResult({
          success: true,
          grade: response.grade,
          batchId: response.batch_id
        });
      } else {
        setResult({
          success: false,
          message: 'No grade data found for the specified production details.'
        });
      }
    } catch (error) {
      if (error.status === 404) {
        setResult({
          success: false,
          message: 'No grade data found for the specified production details.'
        });
      } else {
        setResult({
          success: false,
          message: 'An error occurred while checking the grade. Please try again.'
        });
        showToast('Failed to check grade', 'error');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleBatchChange = (e) => {
    let value = e.target.value.toUpperCase().replace(/O/g, "0");
    if (value.length > 5) value = value.slice(0, 5);
    setBatchNumber(value);
  };

  const clearForm = () => {
    setFlavour('');
    setBatchNumber('');
    setProductionDate('');
    setProductionTime('');
    setResult(null);
  };

  if (authChecking || masterLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            {authChecking ? 'Checking permissions...' : 'Loading data...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Main content */}
      <div className="pt-4">
        <div className="max-w-2xl mx-auto px-4 py-4">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Check Grade</h1>
          </div>

          {/* Form Card */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Check Grade Details</h2>
            
            <div className="space-y-3">
              {/* Flavour and Batch Number Row */}
              <div className="grid grid-cols-10 gap-3">
                <div className="relative col-span-6">
                  <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Flavour</label>
                  <select
                    value={flavour}
                    onChange={(e) => setFlavour(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  >
                    <option value="">Choose...</option>
                    {masterData.flavours.map(f => 
                      <option key={f.id} value={f.id}>{f.display_name}</option>
                    )}
                  </select>
                </div>
                <div className="relative col-span-4">
                  <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Batch</label>
                  <input
                    type="text"
                    value={batchNumber}
                    onChange={handleBatchChange}
                    placeholder="KN01X"
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Production Date and Time Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Production Date</label>
                  <input
                    type="date"
                    value={productionDate}
                    onChange={(e) => setProductionDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500">Production Time</label>
                  <input
                    type="time"
                    value={productionTime}
                    onChange={(e) => setProductionTime(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Clear button */}
            <div className="flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600">
              <button
                onClick={clearForm}
                className="flex-1 px-3 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-md transition-colors text-sm font-medium border border-gray-200 dark:border-gray-600"
              >
                Clear Form
              </button>
            </div>
          </div>

          {/* Result Card */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Grade Result</h2>
            
            {checking ? (
              <div className="flex items-center justify-center py-8">
                <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                  <span>Checking grade...</span>
                </div>
              </div>
            ) : result ? (
              result.success ? (
                <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
                  <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Grade Found</h3>
                  <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-4 rounded-lg border text-center">
                    {result.grade.grade} - {result.grade.name}
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border border-red-200 dark:border-red-700">
                  <h3 className="text-base font-semibold text-red-700 dark:text-red-300 uppercase tracking-wide mb-2 text-center">No Grade Found</h3>
                  <p className="text-sm text-red-600 dark:text-red-400 bg-white dark:bg-gray-800 p-3 rounded-lg border text-center">
                    {result.message || 'No grade data found for the specified production details.'}
                  </p>
                </div>
              )
            ) : (
              <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600">
                <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center">Ready to Check</h3>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <span className="text-2xl">🔍</span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Fill out all fields above to check the grade</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}