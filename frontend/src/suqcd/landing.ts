// @ts-nocheck
'use client';

import React from 'react';
import { createRoot } from 'react-dom/client';

const ReactDOM = { createRoot };

// Landing Page Component
function LandingPage() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    // Check for error in URL params
    const urlParams = new URLSearchParams(window.location.search);
    const errorCode = urlParams.get('error');
    if (errorCode === '403') {
      setError("Access denied. You don't have permission to access that page.");
    }
  }, []);

  React.useEffect(() => {
    // Check if user is authenticated using JWT tokens
    const checkAuth = async () => {
      try {
        // Check authentication status with error suppression for landing page
        const isAuth = await window.SUQCD_AUTH.isAuthenticated(true);
        if (isAuth) {
          const response = await window.SUQCD_AUTH.getCurrentUser(true);
          setUser(response.user);
        }
      } catch (error) {
        // Silently handle auth check failures on landing page
        // No need to show error toasts for unauthenticated users
        console.log('User not authenticated, showing login options');
      }
      setLoading(false);
    };

    checkAuth();

    // Listen for auth events
    const handleLogin = event => {
      setUser(event.detail);
    };

    const handleLogout = () => {
      setUser(null);
    };

    window.addEventListener('auth:login', handleLogin);
    window.addEventListener('auth:logout', handleLogout);

    return () => {
      window.removeEventListener('auth:login', handleLogin);
      window.removeEventListener('auth:logout', handleLogout);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await window.SUQCD_AUTH.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Check user permissions
  const isManager = user?.is_manager || false;
  const isLaboratory = user?.is_laboratory || false;
  const isTraceability = user?.is_traceability || false;

  // Navigation buttons data (removed icons)
  const navigationButtons = [
    {
      title: 'Dashboard',
      href: '/admin-dashboard/',
      available: isManager
    },
    {
      title: 'Traceability',
      href: '/shipments/',
      available: isManager || isTraceability
    },
    {
      title: 'Lab Analysis',
      href: '/laboratory/',
      available: isManager || isLaboratory
    },
    {
      title: 'Trace Batch',
      href: '/search-batch/',
      available: isManager
    },
    {
      title: 'Check Grade',
      href: '/check-grade/',
      available: true
    }
  ];

  const availableButtons = navigationButtons.filter(button => button.available);

  if (loading) {
    return React.createElement(
      'div',
      { className: 'flex items-center justify-center min-h-screen' },
      React.createElement(
        'div',
        { className: 'text-center' },
        React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading...')
      )
    );
  }

  return React.createElement(
    'div',
    { className: 'min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900' },
    // Universal Navbar (show for all users, including unauthenticated)
    React.createElement(window.SUQCD_NAVBAR.UniversalNavbar, { user, showNavbar: true }),

    React.createElement(
      'div',
      { className: 'relative flex items-center justify-center px-4 pt-2 min-h-[calc(100vh-5rem)]' },
      // Background decoration
      React.createElement(
        'div',
        { className: 'absolute inset-0 overflow-hidden pointer-events-none' },
        React.createElement('div', {
          className: 'absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl'
        }),
        React.createElement('div', {
          className: 'absolute -bottom-40 -left-40 w-80 h-80 bg-green-200/20 dark:bg-green-500/10 rounded-full blur-3xl'
        })
      ),

      React.createElement(
        'div',
        { className: 'relative z-10 w-full max-w-md mx-auto' },
        // Time-conscious greeting for authenticated users or title/subtitle for unauthenticated
        user
          ? React.createElement(
              'div',
              { className: 'text-center mb-6' },
              React.createElement(
                'div',
                {
                  className:
                    'bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border border-gray-200/50 dark:border-gray-700/50'
                },
                React.createElement(
                  'p',
                  { className: 'text-sm text-gray-700 dark:text-gray-300 font-medium' },
                  (() => {
                    const hour = new Date().getHours();
                    const name = window.SUQCD_UTILS.getUserDisplayName(user);
                    let greeting;
                    if (hour < 12) greeting = 'Good morning';
                    else if (hour < 17) greeting = 'Good afternoon';
                    else greeting = 'Good evening';
                    return `${greeting}, ${name}!`;
                  })()
                )
              )
            )
          : React.createElement(
              'div',
              { className: 'text-center mb-6' },
              React.createElement(
                'h1',
                { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3' },
                'Welcome to 7up QC'
              ),
              React.createElement(
                'p',
                { className: 'text-gray-600 dark:text-gray-400 leading-relaxed' },
                'Track shipments quality and hourly lab analysis with our comprehensive quality control system.'
              )
            ),

        // Error message
        error &&
          React.createElement(
            'div',
            {
              className:
                'mb-6 p-4 bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-xl text-red-700 dark:text-red-300 text-sm text-center shadow-lg'
            },
            error
          ),

        // Main card
        React.createElement(
          'div',
          {
            className:
              'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-8'
          },

          user
            ? React.createElement(
                'div',
                { className: 'space-y-3' },
                availableButtons.map(button =>
                  React.createElement(
                    'a',
                    {
                      key: button.title,
                      href: button.href,
                      className:
                        'block w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-700 dark:to-blue-800 dark:hover:from-blue-600 dark:hover:to-blue-700 text-white px-6 py-4 rounded-xl text-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] border-0'
                    },
                    button.title
                  )
                )
              )
            : React.createElement(
                'div',
                { className: 'space-y-4' },
                React.createElement(
                  'a',
                  {
                    href: '/login/',
                    className:
                      'block w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] text-center'
                  },
                  'Sign In to Your Account'
                ),
                React.createElement(
                  'a',
                  {
                    href: '/signup/',
                    className:
                      'block w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 py-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] text-center'
                  },
                  'Create New Account'
                )
              )
        )
      )
    )
  );
}

export function mountLanding() {
  const rootEl = document.getElementById('react-root');
  if (!rootEl) return () => {};
  const root = ReactDOM.createRoot(rootEl);
  root.render(React.createElement(LandingPage));
  return () => root.unmount();
}
