// @ts-nocheck
'use client';

import React from 'react';

export function initGlobals() {
  if (typeof window === 'undefined') return;
  if (window.__suqcd_base_initialized__) return;
  window.__suqcd_base_initialized__ = true;

  window.SUQCD_USER_DATA = window.SUQCD_USER_DATA || {};

  // CSRF Token
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === name + '=') {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

  // Global Toast System
  const globalApiStatusEl = document.getElementById('globalApiStatus');
  const globalApiStatusText = document.getElementById('globalApiStatusText');
  const globalApiStatusClose = document.getElementById('globalApiStatusClose');
  let globalToastTimeout;

  function showGlobalApi(message, isSuccess) {
    if (!globalApiStatusEl || !globalApiStatusText) return;
    globalApiStatusText.textContent = message;
    globalApiStatusEl.classList.remove('hidden');
    globalApiStatusEl.classList.toggle('bg-green-600', !!isSuccess);
    globalApiStatusEl.classList.toggle('bg-red-600', !isSuccess);
    clearTimeout(globalToastTimeout);
    globalToastTimeout = setTimeout(() => {
      globalApiStatusEl.classList.add('hidden');
    }, 5000);
  }

  function showGlobalApiError(message) {
    showGlobalApi(message, false);
  }
  function showGlobalApiSuccess(message) {
    showGlobalApi(message, true);
  }

  if (globalApiStatusClose) {
    globalApiStatusClose.addEventListener('click', () => globalApiStatusEl.classList.add('hidden'));
  }

  // Global API Function
  async function fetchFromAPI(endpoint, options = {}) {
    const csrftoken = getCookie('csrftoken');
    const defaultHeaders = { 'Content-Type': 'application/json' };

    if (csrftoken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method?.toUpperCase())) {
      defaultHeaders['X-CSRFToken'] = csrftoken;
    }

    options.headers = { ...defaultHeaders, ...options.headers };
    options.credentials = 'include';

    try {
      const response = await fetch(endpoint, options);
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { message: response.statusText };
        }

        // Get user-friendly error message
        let userMessage = getUserFriendlyErrorMessage(response.status, errorData);

        // Log technical details for debugging
        console.error(`API Error ${response.status} from ${endpoint}:`, errorData);

        const err = new Error(userMessage);
        err.status = response.status;
        err.data = errorData;
        throw err;
      }
      if (response.status === 204) return null;
      return response.json();
    } catch (error) {
      console.error(`Fetch error from ${endpoint}:`, error);
      if (!(options && options.suppressGlobalError && (error.status === 404 || error.status === 400 || error.status === 403))) {
        showGlobalApiError(error.message);
      }
      throw error;
    }
  }

  // Helper function to convert technical errors to user-friendly messages
  function getUserFriendlyErrorMessage(status, errorData) {
    // First check if the API already provided a user-friendly error message
    if (errorData && errorData.error) {
      return errorData.error;
    }

    // Extract message from various error data formats
    let detail = '';
    if (typeof errorData === 'string') {
      detail = errorData;
    } else if (errorData && errorData.detail) {
      detail = errorData.detail;
    } else if (errorData && errorData.message) {
      detail = errorData.message;
    } else if (Array.isArray(errorData) && errorData.length > 0) {
      const first = errorData[0];
      detail = typeof first === 'string' ? first : '';
    } else if (typeof errorData === 'object' && errorData !== null) {
      // Extract field-specific errors
      const parts = [];
      for (const [k, v] of Object.entries(errorData)) {
        if (Array.isArray(v) && v.length > 0) {
          parts.push(typeof v[0] === 'string' ? v[0] : '');
        } else if (typeof v === 'string') {
          parts.push(v);
        }
      }
      if (parts.length) detail = parts.join('; ');
    }

    // If we have a clean detail message without technical jargon, use it
    if (detail && !detail.includes('HTTP') && !detail.includes('status') && !detail.includes('code')) {
      return detail;
    }

    // Otherwise, provide user-friendly messages based on status code
    switch (status) {
      case 400:
        return 'Invalid request. Please check your input and try again.';
      case 401:
        return 'Authentication required. Please log in and try again.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'The requested resource was not found.';
      case 409:
        return 'This action conflicts with existing data.';
      case 422:
        return 'Invalid data provided. Please check your input.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      case 500:
        return 'A server error occurred. Please try again later.';
      case 502:
      case 503:
      case 504:
        return 'The service is temporarily unavailable. Please try again later.';
      default:
        return 'An unexpected error occurred. Please try again later.';
    }
  }

  // Enhanced Theme Management
  let currentTheme = localStorage.getItem('theme') || 'system';
  let mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function initializeTheme() {
    applyTheme(currentTheme);
    // Listen for OS theme changes
    mediaQuery.addEventListener('change', handleSystemThemeChange);
  }

  function handleSystemThemeChange(e) {
    if (currentTheme === 'system') {
      document.documentElement.classList.toggle('dark', e.matches);
      // Dispatch event for components to react
      window.dispatchEvent(new CustomEvent('theme:change', { detail: currentTheme }));
    }
  }

  function applyTheme(theme) {
    currentTheme = theme;
    if (theme === 'system') {
      const prefersDark = mediaQuery.matches;
      document.documentElement.classList.toggle('dark', prefersDark);
    } else {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
    localStorage.setItem('theme', theme);
    // Dispatch event for components to react
    window.dispatchEvent(new CustomEvent('theme:change', { detail: theme }));
  }

  function toggleTheme() {
    const themes = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(currentTheme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    applyTheme(nextTheme);
  }

  function getCurrentTheme() {
    return currentTheme;
  }

  initializeTheme();

  // Expose theme functions globally
  window.SUQCD_THEME = {
    toggle: toggleTheme,
    apply: applyTheme,
    current: getCurrentTheme
  };

  // Enhanced offline caching system for master data
  const CACHE_DURATION = {
    MASTER_DATA: 4 * 60 * 60 * 1000, // 4 hours
    USER_DATA: 30 * 60 * 1000, // 30 minutes
    DRAFT_DATA: 7 * 24 * 60 * 60 * 1000 // 7 days
  };

  const CacheManager = {
    // Generic cache operations
    set: function (key, data, duration = CACHE_DURATION.MASTER_DATA) {
      try {
        const cacheItem = {
          data: data,
          timestamp: Date.now(),
          expires: Date.now() + duration
        };
        localStorage.setItem(key, JSON.stringify(cacheItem));
        return true;
      } catch (e) {
        console.warn(`Failed to cache ${key}:`, e);
        return false;
      }
    },

    get: function (key, maxAge = null) {
      try {
        const cached = localStorage.getItem(key);
        if (!cached) return null;

        const cacheItem = JSON.parse(cached);
        const now = Date.now();

        // Check expiration
        if (cacheItem.expires && now > cacheItem.expires) {
          localStorage.removeItem(key);
          return null;
        }

        // Check custom max age
        if (maxAge && now - cacheItem.timestamp > maxAge) {
          return null;
        }

        return cacheItem.data;
      } catch (e) {
        console.warn(`Failed to load cache ${key}:`, e);
        localStorage.removeItem(key);
        return null;
      }
    },

    isValid: function (key, maxAge = null) {
      const cached = this.get(key, maxAge);
      return cached !== null;
    },

    remove: function (key) {
      localStorage.removeItem(key);
    },

    clear: function () {
      // Clear all SUQCD cache items
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('suqcd_')) {
          localStorage.removeItem(key);
        }
      });
    }
  };

  // Auto-refresh master data in background when app becomes active
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.SUQCD_CACHE?.masterData?.isValid()) {
      // Refresh in background if data is older than 1 hour
      const cached = localStorage.getItem('suqcd_master_data_cache');
      if (cached) {
        try {
          const cacheItem = JSON.parse(cached);
          const ageHours = (Date.now() - cacheItem.timestamp) / (1000 * 60 * 60);
          if (ageHours > 1) {
            setTimeout(() => {
              if (window.SUQCD_CACHE?.masterData?.backgroundRefresh) {
                window.SUQCD_CACHE.masterData.backgroundRefresh();
              }
            }, 1000); // Delay to avoid blocking UI
          }
        } catch (e) {
          console.warn('Failed to check cache age:', e);
        }
      }
    }
  });

  // Expose caching utilities globally
  window.SUQCD_CACHE = {
    manager: CacheManager,
    DURATION: CACHE_DURATION
  };

  // Handle browser tab visibility changes to prevent white screen issues
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const hash = window.location.hash.slice(1);
      // If we are on a specific view/edit page and tab becomes visible, reload to restore state
      if (hash.startsWith('view/') || hash.startsWith('edit/')) {
        // Small delay to ensure tab is fully active
        setTimeout(() => {
          if (document.querySelector('#react-root .flex.items-center.justify-center.min-h-screen')) {
            // White screen detected, reload the page
            window.location.reload();
          }
        }, 100);
      }
    }
  });

  // --- EXPIRY DATE CALCULATION (Frontend implementation of backend logic) ---
  function computeBestBeforeDate(flavourObj, prodDateISO) {
    if (!flavourObj || !prodDateISO) throw new Error('Invalid args to computeBestBeforeDate');
    const containerCode = getContainerCodeFromFlavour(flavourObj);
    const isMD = String(flavourObj.flavour || '').toUpperCase() === 'MD';
    const isAQF = String(flavourObj.flavour || '').toUpperCase() === 'AQF';
    const prodDate = parseISODate(prodDateISO);

    if (containerCode === 'PET') {
      if (isAQF) {
        // AQF exception: PET container but 1 year instead of 6 months
        const oneYearLater = addMonths(prodDate, 12);
        const minusOneDay = addDays(oneYearLater, -1);
        return formatISODate(minusOneDay);
      } else {
        // Regular PET: 6 months - 1 day
        const sixMonthsLater = addMonths(prodDate, 6);
        const minusOneDay = addDays(sixMonthsLater, -1);
        return formatISODate(minusOneDay);
      }
    }

    if (isMD) {
      const plusTwelve = addMonths(prodDate, 12);
      const eom = endOfMonth(plusTwelve);
      return formatISODate(eom);
    }

    if (containerCode === 'RGB') {
      const plusNine = addMonths(prodDate, 9);
      const eom = endOfMonth(plusNine);
      return formatISODate(eom);
    }

    // Fallback: treat as PET-like (6 months)
    const sixMonthsLater = addMonths(prodDate, 6);
    const minusOneDay = addDays(sixMonthsLater, -1);
    return formatISODate(minusOneDay);
  }

  function getContainerCodeFromFlavour(flavourObj) {
    if (flavourObj.container_code && typeof flavourObj.container_code === 'string') {
      return flavourObj.container_code.toUpperCase();
    }
    if (flavourObj.container && typeof flavourObj.container === 'object' && flavourObj.container.container) {
      return String(flavourObj.container.container).toUpperCase();
    }
    const display = String(flavourObj.display_name || '').trim();
    if (display) {
      const lastToken = display.split(/\s+/).pop().toUpperCase();
      if (lastToken === 'PET' || lastToken === 'RGB') return lastToken;
    }
    return undefined;
  }

  function parseISODate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function formatISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  function addMonths(date, months) {
    const d = new Date(date.getTime());
    const targetMonth = d.getMonth() + months;
    const y = d.getFullYear() + Math.floor(targetMonth / 12);
    const m = ((targetMonth % 12) + 12) % 12;
    const day = Math.min(d.getDate(), daysInMonth(y, m));
    return new Date(y, m, day);
  }
  function addDays(date, days) {
    const d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }
  function endOfMonth(date) {
    const y = date.getFullYear();
    const m = date.getMonth();
    return new Date(y, m + 1, 0);
  }
  function daysInMonth(year, monthZeroIndexed) {
    return new Date(year, monthZeroIndexed + 1, 0).getDate();
  }

  // Expose for global usage
  window.SUQCD_EXPIRY = { computeBestBeforeDate };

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

  // Expose globally
  window.SUQCD_UTILS = { getUserDisplayName };

  // Universal Navbar Component
  function UniversalNavbar({ user, showNavbar = true }) {
    if (!showNavbar) return null;

    const [theme, setTheme] = React.useState(window.SUQCD_THEME.current());
    const displayName = getUserDisplayName(user);

    // Listen for theme changes
    React.useEffect(() => {
      const handleThemeChange = e => {
        setTheme(e.detail);
      };
      window.addEventListener('theme:change', handleThemeChange);
      return () => window.removeEventListener('theme:change', handleThemeChange);
    }, []);

    const handleLogout = async () => {
      try {
        await window.SUQCD_AUTH.logout();
        window.location.href = '/login/';
      } catch (error) {
        console.error('Logout error:', error);
        // Force logout anyway
        window.location.href = '/login/';
      }
    };

    const handleThemeToggle = () => {
      window.SUQCD_THEME.toggle();
    };

    // Theme icons
    const getThemeIcon = () => {
      switch (theme) {
        case 'light':
          return React.createElement(
            'svg',
            {
              className: 'w-4 h-4',
              fill: 'none',
              stroke: 'currentColor',
              viewBox: '0 0 24 24'
            },
            React.createElement('path', {
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              strokeWidth: 2,
              d: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z'
            })
          );
        case 'dark':
          return React.createElement(
            'svg',
            {
              className: 'w-4 h-4',
              fill: 'none',
              stroke: 'currentColor',
              viewBox: '0 0 24 24'
            },
            React.createElement('path', {
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              strokeWidth: 2,
              d: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'
            })
          );
        case 'system':
          return React.createElement(
            'svg',
            {
              className: 'w-4 h-4',
              viewBox: '0 0 24 24'
            },
            React.createElement('circle', {
              cx: '12',
              cy: '12',
              r: '9',
              fill: 'currentColor'
            }),
            React.createElement('path', {
              d: 'M12 3a9 9 0 0 0 0 18z',
              fill: 'white'
            })
          );
        default:
          return null;
      }
    };

    return React.createElement(
      'nav',
      {
        className:
          'sticky top-0 z-50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm'
      },
      React.createElement(
        'div',
        { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
        React.createElement(
          'div',
          { className: 'flex justify-between items-center h-16' },
          // Left side - Logo/Title
          React.createElement(
            'div',
            { className: 'flex items-center space-x-4' },
            React.createElement(
              'a',
              {
                href: '/',
                className:
                  'flex items-center space-x-2 text-xl font-bold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors'
              },
              React.createElement(
                'div',
                {
                  className:
                    'w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg'
                },
                '7up'
              ),
              React.createElement('span', null, 'QC')
            )
          ),

          // Right side - Theme toggle, User info and logout
          React.createElement(
            'div',
            { className: 'flex items-center space-x-3' },
            // Theme toggle button (always visible)
            React.createElement(
              'button',
              {
                onClick: handleThemeToggle,
                className:
                  'inline-flex items-center justify-center w-9 h-9 rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600',
                title: `Current theme: ${theme}. Click to cycle through light/dark/system.`
              },
              getThemeIcon()
            ),

            // User-specific elements (only show if authenticated)
            user &&
              React.createElement(
                'div',
                { className: 'flex items-center space-x-3' },
                // User greeting
                React.createElement(
                  'div',
                  { className: 'hidden sm:flex items-center space-x-2 text-sm' },
                  React.createElement(
                    'div',
                    {
                      className:
                        'w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-600 dark:to-gray-700 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-300 font-medium border border-gray-200 dark:border-gray-600'
                    },
                    displayName.charAt(0).toUpperCase()
                  ),
                  React.createElement(
                    'span',
                    { className: 'text-gray-700 dark:text-gray-300 font-medium' },
                    `Hello, ${displayName}`
                  )
                ),

                // Mobile user name
                React.createElement(
                  'div',
                  { className: 'sm:hidden text-sm font-medium text-gray-700 dark:text-gray-300' },
                  displayName
                ),

                // Logout button
                React.createElement(
                  'button',
                  {
                    onClick: handleLogout,
                    className:
                      'inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 border border-gray-200 dark:border-gray-600 hover:border-red-300 dark:hover:border-red-600'
                  },
                  React.createElement(
                    'svg',
                    {
                      className: 'w-4 h-4 mr-1.5',
                      fill: 'none',
                      stroke: 'currentColor',
                      viewBox: '0 0 24 24'
                    },
                    React.createElement('path', {
                      strokeLinecap: 'round',
                      strokeLinejoin: 'round',
                      strokeWidth: 2,
                      d: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
                    })
                  ),
                  React.createElement('span', { className: 'hidden sm:inline' }, 'Logout')
                )
              )
          )
        )
      )
    );
  }

  // Expose navbar globally
  window.SUQCD_NAVBAR = { UniversalNavbar };

  // --- AUTHENTICATION UTILITIES ---

  // Token management
  const AUTH_STORAGE_KEY = 'suqcd_auth';

  function getAuthTokens() {
    try {
      const auth = localStorage.getItem(AUTH_STORAGE_KEY);
      return auth ? JSON.parse(auth) : null;
    } catch (e) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
  }

  function setAuthTokens(tokens) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(tokens));
  }

  function removeAuthTokens() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  function isTokenExpired(token) {
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() >= payload.exp * 1000;
    } catch (e) {
      return true;
    }
  }

  // Enhanced API function with JWT authentication
  async function fetchFromAPIWithAuth(endpoint, options = {}) {
    const auth = getAuthTokens();

    if (auth && auth.access) {
      // Check if access token is expired
      if (isTokenExpired(auth.access)) {
        console.log('Access token expired, attempting refresh...');
        // Try to refresh token
        try {
          const refreshResponse = await fetch('/api/auth/token/refresh/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: auth.refresh })
          });

          if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();
            const newAuth = { ...auth, access: refreshData.access };
            setAuthTokens(newAuth);
            auth.access = refreshData.access;
            console.log('Token refresh successful');
          } else {
            console.error('Token refresh failed:', refreshResponse.status, refreshResponse.statusText);
            // Refresh failed, remove tokens
            removeAuthTokens();
            window.dispatchEvent(new CustomEvent('auth:logout'));
            throw new Error('Authentication required');
          }
        } catch (error) {
          console.error('Token refresh error:', error);
          removeAuthTokens();
          window.dispatchEvent(new CustomEvent('auth:logout'));
          throw new Error('Authentication required');
        }
      }

      // Add authorization header
      options.headers = {
        ...options.headers,
        Authorization: `Bearer ${auth.access}`
      };
    }

    return fetchFromAPI(endpoint, options);
  }

  // Authentication API functions
  async function loginUser(username, password) {
    console.log('Attempting login for user:', username);
    try {
      const response = await fetchFromAPI('/api/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });

      if (response.access) {
        console.log('Login successful for user:', username);
        setAuthTokens({
          access: response.access,
          refresh: response.refresh
        });
        window.dispatchEvent(new CustomEvent('auth:login', { detail: response.user }));
        return response;
      }
      console.error('Login failed for user:', username, 'Response:', response);
      throw new Error(response.error || 'Login failed');
    } catch (error) {
      console.error('Login error for user:', username, error);
      throw error;
    }
  }

  async function signupUser(userData) {
    console.log('Attempting signup for user:', userData.username);
    try {
      const response = await fetchFromAPI('/api/auth/signup/', {
        method: 'POST',
        body: JSON.stringify(userData)
      });

      if (response.access) {
        console.log('Signup successful for user:', userData.username);
        setAuthTokens({
          access: response.access,
          refresh: response.refresh
        });
        window.dispatchEvent(new CustomEvent('auth:login', { detail: response.user }));
        return response;
      }
      console.error('Signup failed for user:', userData.username, 'Response:', response);
      throw new Error(response.error || 'Signup failed');
    } catch (error) {
      console.error('Signup error for user:', userData.username, error);
      throw error;
    }
  }

  async function logoutUser() {
    console.log('Logging out user...');
    const auth = getAuthTokens();
    if (auth && auth.refresh) {
      try {
        await fetchFromAPIWithAuth('/api/auth/logout/', {
          method: 'POST',
          body: JSON.stringify({ refresh: auth.refresh })
        });
        console.log('Logout API call successful');
      } catch (e) {
        console.warn('Logout API call failed (ignoring):', e);
        // Ignore logout API errors
      }
    }
    removeAuthTokens();
    window.dispatchEvent(new CustomEvent('auth:logout'));
    console.log('User logged out successfully');
  }

  async function getCurrentUser(suppressErrors = false) {
    console.log('Getting current user profile...');
    try {
      // First try with JWT authentication
      const response = await fetchFromAPIWithAuth('/api/auth/profile/',
        suppressErrors ? { suppressGlobalError: true } : {}
      );
      console.log('Current user profile retrieved successfully');
      return response;
    } catch (error) {
      console.log('JWT auth failed, trying session auth fallback...');
      // If JWT auth fails, try session-based auth as fallback
      try {
        const sessionResponse = await fetchFromAPI('/api/auth/profile/',
          suppressErrors ? { suppressGlobalError: true } : {}
        );
        console.log('Current user profile retrieved via session auth');
        return sessionResponse;
      } catch (sessionError) {
        if (!suppressErrors) {
          console.error('Both JWT and session auth failed:', sessionError);
        }
        removeAuthTokens();
        throw sessionError;
      }
    }
  }

  // Expose authentication functions globally
  window.SUQCD_AUTH = {
    login: loginUser,
    signup: signupUser,
    logout: logoutUser,
    getCurrentUser: getCurrentUser,
    getTokens: getAuthTokens,
    isAuthenticated: async (suppressErrors = false) => {
      // First check JWT tokens
      const auth = getAuthTokens();
      if (auth && auth.access && !isTokenExpired(auth.access)) {
        return true;
      }

      // If no valid JWT tokens, try session-based auth
      try {
        await fetchFromAPI('/api/auth/profile/',
          suppressErrors ? { suppressGlobalError: true } : {}
        );
        return true;
      } catch (error) {
        return false;
      }
    }
  };

  window.SUQCD_API = {
    fetchFromAPI,
    fetchFromAPIWithAuth,
    showGlobalApiError,
    showGlobalApiSuccess
  };

  window.fetchFromAPI = fetchFromAPI;
  window.fetchFromAPIWithAuth = fetchFromAPIWithAuth;
}
