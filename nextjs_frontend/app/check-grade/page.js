'use client';

import { useState, useEffect, createContext, useContext } from 'react';
import UniversalNavbar from '../components/UniversalNavbar';

// API Configuration
const API_ENDPOINTS = {
  checkGrade: '/api/trace/check-grade/',
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  flavours: '/api/trace/flavours/',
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
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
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

// Custom hook for master data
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
        if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
          const [gradesRes, linesRes, flavoursRes] = await Promise.all([
            window.fetchFromAPIWithAuth(API_ENDPOINTS.grades),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.lines),
            window.fetchFromAPIWithAuth(API_ENDPOINTS.flavours)
          ]);

          const normalize = (data) => Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : []);

          setMasterData({
            grades: normalize(gradesRes),
            lines: normalize(linesRes),
            flavours: normalize(flavoursRes)
          });
        }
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

// Check Grade Component
function CheckGradeApp() {
  const { showToast } = useToast();
  const { masterData, loading } = useMasterData();
  const [user, setUser] = useState(null);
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
        if (typeof window !== 'undefined' && window.SUQCD_AUTH) {
          const isAuth = await window.SUQCD_AUTH.isAuthenticated();
          if (!isAuth) {
            window.location.href = '/login/';
            return;
          }

          const response = await window.SUQCD_AUTH.getCurrentUser();
          setUser(response.user);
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

      if (typeof window !== 'undefined' && window.fetchFromAPIWithAuth) {
        const response = await window.fetchFromAPIWithAuth(`${API_ENDPOINTS.checkGrade}?${params.toString()}`, {
          suppressGlobalError: true
        }).catch(error => {
          // Handle expected 404s gracefully - grade not found is normal
          if (error.status === 404) {
            console.log('No grade found for the provided parameters');
            return null;
          }
          throw error;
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

  if (authChecking || loading) {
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
      {/* Universal Navbar */}
      <UniversalNavbar user={user} showNavbar={true} />
      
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
                    {masterData.flavours.map(f => (
                      <option key={f.id} value={f.id}>{f.display_name}</option>
                    ))}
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
                    {`${result.grade.grade} - ${result.grade.name}`}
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

export default function CheckGradePage() {
  return (
    <ToastProvider>
      <CheckGradeApp />
    </ToastProvider>
  );
}