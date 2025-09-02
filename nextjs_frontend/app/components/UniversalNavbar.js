'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// User display utility
function getUserDisplayName(user) {
  if (!user) return '';
  
  let displayName = '';
  if (user.first_name && user.first_name.trim()) {
    displayName = user.first_name.trim();
  } else if (user.username) {
    displayName = user.username;
  }
  
  // Capitalize first letter
  if (displayName) {
    return displayName.charAt(0).toUpperCase() + displayName.slice(1).toLowerCase();
  }
  
  return '';
}

export default function UniversalNavbar({ user, showNavbar = true }) {
  const [theme, setTheme] = useState('system');
  const [globalsReady, setGlobalsReady] = useState(false);
  
  useEffect(() => {
    // Check if globals are ready and initialize
    const checkGlobals = () => {
      if (typeof window !== 'undefined' && window.SUQCD_THEME && window.SUQCD_AUTH) {
        setGlobalsReady(true);
        setTheme(window.SUQCD_THEME.current());
      } else {
        // Retry if globals aren't ready yet
        setTimeout(checkGlobals, 50);
      }
    };
    
    checkGlobals();

    // Listen for theme changes
    const handleThemeChange = (e) => {
      setTheme(e.detail);
    };
    
    if (typeof window !== 'undefined') {
      window.addEventListener('theme:change', handleThemeChange);
      return () => window.removeEventListener('theme:change', handleThemeChange);
    }
  }, []);

  if (!showNavbar) return null;

  const displayName = typeof window !== 'undefined' && window.SUQCD_UTILS 
    ? window.SUQCD_UTILS.getUserDisplayName(user)
    : (user?.first_name || user?.username || '');

  const handleLogout = async () => {
    try {
      if (globalsReady && window.SUQCD_AUTH) {
        await window.SUQCD_AUTH.logout();
        window.location.href = '/login/';
      } else {
        // Fallback if globals aren't ready
        console.warn('Auth not ready, forcing logout');
        window.location.href = '/login/';
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout anyway
      window.location.href = '/login/';
    }
  };

  const handleThemeToggle = () => {
    if (globalsReady && window.SUQCD_THEME) {
      window.SUQCD_THEME.toggle();
    } else {
      console.warn('Theme toggle not ready');
    }
  };

  // Theme icons
  const getThemeIcon = () => {
    switch(theme) {
      case 'light':
        return (
          <svg 
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        );
      case 'dark':
        return (
          <svg 
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
            />
          </svg>
        );
      case 'system':
        return (
          <svg 
            className="w-4 h-4"
            viewBox="0 0 24 24"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="currentColor"
            />
            <path
              d="M12 3a9 9 0 0 0 0 18z"
              fill="white"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Logo/Title */}
          <div className="flex items-center space-x-4">
            <Link 
              href="/"
              className="flex items-center space-x-2 text-xl font-bold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg">
                7up
              </div>
              <span>QC</span>
            </Link>
          </div>

          {/* Right side - Theme toggle, User info and logout */}
          <div className="flex items-center space-x-3">
            {/* Theme toggle button (always visible) */}
            <button
              onClick={handleThemeToggle}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600"
              title={`Current theme: ${theme}. Click to cycle through light/dark/system.`}
            >
              {getThemeIcon()}
            </button>

            {/* User-specific elements (only show if authenticated) */}
            {user && (
              <div className="flex items-center space-x-3">
                {/* User greeting */}
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-600 dark:to-gray-700 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-300 font-medium border border-gray-200 dark:border-gray-600">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {`Hello, ${displayName}`}
                  </span>
                </div>

                {/* Mobile user name */}
                <div className="sm:hidden text-sm font-medium text-gray-700 dark:text-gray-300">
                  {displayName}
                </div>

                {/* Logout button */}
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 border border-gray-200 dark:border-gray-600 hover:border-red-300 dark:hover:border-red-600"
                >
                  <svg 
                    className="w-4 h-4 mr-1.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}