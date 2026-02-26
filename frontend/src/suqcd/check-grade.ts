// @ts-nocheck
'use client';

import React from 'react';
import { createRoot } from 'react-dom/client';

const ReactDOM = { createRoot };

function fetchFromAPIWithAuth(...args) {
  return window.fetchFromAPIWithAuth(...args);
}

// API Configuration
const API_ENDPOINTS = {
  checkGrade: '/api/trace/check-grade/',
  grades: '/api/trace/grades/',
  lines: '/api/trace/lines/',
  flavours: '/api/trace/flavours/'
};

// Toast Context
const ToastContext = React.createContext();

function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = React.useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  return React.createElement(
    ToastContext.Provider,
    { value: { showToast } },
    children,
    React.createElement(
      'div',
      { className: 'fixed bottom-4 right-4 z-50 space-y-2' },
      toasts.map(toast =>
        React.createElement(
          'div',
          {
            key: toast.id,
            className: `animate-slide-in px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 text-white ${
              toast.type === 'success'
                ? 'bg-green-500'
                : toast.type === 'error'
                  ? 'bg-red-500'
                  : toast.type === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-blue-500'
            }`
          },
          React.createElement('span', null, toast.message)
        )
      )
    )
  );
}

// Custom hook for master data
function useMasterData() {
  const [masterData, setMasterData] = React.useState({
    grades: [],
    lines: [],
    flavours: []
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [gradesRes, linesRes, flavoursRes] = await Promise.all([
          fetchFromAPIWithAuth(API_ENDPOINTS.grades),
          fetchFromAPIWithAuth(API_ENDPOINTS.lines),
          fetchFromAPIWithAuth(API_ENDPOINTS.flavours)
        ]);

        const normalize = data => (Array.isArray(data) ? data : data && Array.isArray(data.results) ? data.results : []);

        setMasterData({
          grades: normalize(gradesRes),
          lines: normalize(linesRes),
          flavours: normalize(flavoursRes)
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

// Check Grade Component
function CheckGradeApp() {
  const { showToast } = useToast();
  const { masterData, loading } = useMasterData();
  const [user, setUser] = React.useState(null);
  const [authChecking, setAuthChecking] = React.useState(true);

  // Form state
  const [flavour, setFlavour] = React.useState('');
  const [batchNumber, setBatchNumber] = React.useState('');
  const [productionDate, setProductionDate] = React.useState('');
  const [productionTime, setProductionTime] = React.useState('');

  // Result state
  const [result, setResult] = React.useState(null);
  const [checking, setChecking] = React.useState(false);

  // Check authentication
  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuth = await window.SUQCD_AUTH.isAuthenticated();
        if (!isAuth) {
          window.location.href = '/login/';
          return;
        }

        const response = await window.SUQCD_AUTH.getCurrentUser();
        setUser(response.user);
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

    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  // Auto-check grade when all fields are filled
  React.useEffect(() => {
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

      const response = await fetchFromAPIWithAuth(`${API_ENDPOINTS.checkGrade}?${params.toString()}`, {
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

  const handleBatchChange = e => {
    let value = e.target.value.toUpperCase().replace(/O/g, '0');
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
    return React.createElement(
      'div',
      { className: 'flex items-center justify-center min-h-screen' },
      React.createElement(
        'div',
        { className: 'text-center' },
        React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, authChecking ? 'Checking permissions...' : 'Loading data...')
      )
    );
  }

  return React.createElement(
    'div',
    { className: 'min-h-screen bg-gray-50 dark:bg-gray-900' },
    // Universal Navbar
    React.createElement(window.SUQCD_NAVBAR.UniversalNavbar, { user, showNavbar: true }),

    // Main content
    React.createElement(
      'div',
      { className: 'pt-4' },
      React.createElement(
        'div',
        { className: 'max-w-2xl mx-auto px-4 py-4' },
        // Header
        React.createElement(
          'div',
          { className: 'text-center mb-6' },
          React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100' }, 'Check Grade')
        ),

        // Form Card
        React.createElement(
          'div',
          { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6' },
          React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Check Grade Details'),

          React.createElement(
            'div',
            { className: 'space-y-3' },
            // Flavour and Batch Number Row
            React.createElement(
              'div',
              { className: 'grid grid-cols-10 gap-3' },
              React.createElement(
                'div',
                { className: 'relative col-span-6' },
                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Flavour'),
                React.createElement(
                  'select',
                  {
                    value: flavour,
                    onChange: e => setFlavour(e.target.value),
                    className:
                      'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  },
                  React.createElement('option', { value: '' }, 'Choose...'),
                  masterData.flavours.map(f => React.createElement('option', { key: f.id, value: f.id }, f.display_name))
                )
              ),
              React.createElement(
                'div',
                { className: 'relative col-span-4' },
                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Batch'),
                React.createElement('input', {
                  type: 'text',
                  value: batchNumber,
                  onChange: handleBatchChange,
                  placeholder: 'KN01X',
                  className:
                    'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono'
                })
              )
            ),

            // Production Date and Time Row
            React.createElement(
              'div',
              { className: 'grid grid-cols-2 gap-3' },
              React.createElement(
                'div',
                { className: 'relative' },
                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Production Date'),
                React.createElement('input', {
                  type: 'date',
                  value: productionDate,
                  onChange: e => setProductionDate(e.target.value),
                  className:
                    'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                })
              ),
              React.createElement(
                'div',
                { className: 'relative' },
                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Production Time'),
                React.createElement('input', {
                  type: 'time',
                  value: productionTime,
                  onChange: e => setProductionTime(e.target.value),
                  className:
                    'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                })
              )
            )
          ),

          // Clear button
          React.createElement(
            'div',
            { className: 'flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600' },
            React.createElement(
              'button',
              {
                onClick: clearForm,
                className:
                  'flex-1 px-3 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-md transition-colors text-sm font-medium border border-gray-200 dark:border-gray-600'
              },
              'Clear Form'
            )
          )
        ),

        // Result Card
        React.createElement(
          'div',
          { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none' },
          React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Grade Result'),

          checking
            ? React.createElement(
                'div',
                { className: 'flex items-center justify-center py-8' },
                React.createElement(
                  'div',
                  { className: 'flex items-center gap-3 text-blue-600 dark:text-blue-400' },
                  React.createElement('div', { className: 'animate-spin rounded-full h-5 w-5 border-b-2 border-current' }),
                  React.createElement('span', null, 'Checking grade...')
                )
              )
            : result
              ? result.success
                ? React.createElement(
                    'div',
                    {
                      className:
                        'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600'
                    },
                    React.createElement('h3', { className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Grade Found'),
                    React.createElement(
                      'div',
                      { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-4 rounded-lg border text-center' },
                      `${result.grade.grade} - ${result.grade.name}`
                    )
                  )
                : React.createElement(
                    'div',
                    {
                      className:
                        'mt-4 p-3 rounded-xl bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border border-red-200 dark:border-red-700'
                    },
                    React.createElement('h3', { className: 'text-base font-semibold text-red-700 dark:text-red-300 uppercase tracking-wide mb-2 text-center' }, 'No Grade Found'),
                    React.createElement(
                      'p',
                      { className: 'text-sm text-red-600 dark:text-red-400 bg-white dark:bg-gray-800 p-3 rounded-lg border text-center' },
                      result.message || 'No grade data found for the specified production details.'
                    )
                  )
              : React.createElement(
                  'div',
                  {
                    className:
                      'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600'
                  },
                  React.createElement('h3', { className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Ready to Check'),
                  React.createElement(
                    'div',
                    { className: 'bg-white dark:bg-gray-800 p-4 rounded-lg border text-center' },
                    React.createElement(
                      'div',
                      { className: 'w-12 h-12 mx-auto mb-3 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' },
                      React.createElement('span', { className: 'text-2xl' }, '🔍')
                    ),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 text-sm' }, 'Fill out all fields above to check the grade')
                  )
                )
        )
      )
    )
  );
}

export function mountCheckGrade() {
  const rootEl = document.getElementById('react-root');
  if (!rootEl) return () => {};
  const root = ReactDOM.createRoot(rootEl);
  root.render(React.createElement(ToastProvider, null, React.createElement(CheckGradeApp)));
  return () => root.unmount();
}
