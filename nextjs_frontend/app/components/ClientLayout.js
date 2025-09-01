'use client';

import { useEffect } from 'react';

export default function ClientLayout({ children }) {
  useEffect(() => {
    // Initialize theme before any content loads to prevent white flash
    const savedTheme = localStorage.getItem('theme') || 'system';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = savedTheme === 'dark' || (savedTheme === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', shouldUseDark);

    // CSRF Token utility
    function getCookie(name) {
      let cookieValue = null;
      if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
          const cookie = cookies[i].trim();
          if (cookie.substring(0, name.length + 1) === (name + '=')) {
            cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
            break;
          }
        }
      }
      return cookieValue;
    }

    // API Configuration
    const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 
      (process.env.NODE_ENV === 'production' 
        ? 'https://7up.fly.dev'
        : 'http://localhost:8000');

    // Helper function to ensure full URL
    const getFullUrl = (endpoint) => {
      if (endpoint.startsWith('http')) {
        return endpoint;
      }
      return `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
    };

    // Global API Function
    async function fetchFromAPI(endpoint, options = {}) {
      const fullUrl = getFullUrl(endpoint);
      const csrftoken = getCookie('csrftoken');
      const defaultHeaders = { 'Content-Type': 'application/json' };

      if (csrftoken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method?.toUpperCase())) {
        defaultHeaders['X-CSRFToken'] = csrftoken;
      }

      options.headers = { ...defaultHeaders, ...options.headers };
      options.credentials = 'include';

      try {
        const response = await fetch(fullUrl, options);
        if (!response.ok) {
          let errorData;
          try { 
            errorData = await response.json(); 
          } catch (e) { 
            errorData = { message: response.statusText }; 
          }
          
          // Get user-friendly error message
          let userMessage = getUserFriendlyErrorMessage(response.status, errorData);
          
          // Only log errors that aren't suppressed or are unexpected
          if (!options.suppressGlobalError || response.status >= 500) {
            console.error(`API Error ${response.status} from ${fullUrl}:`, errorData);
          }
          
          const err = new Error(userMessage);
          err.status = response.status;
          err.data = errorData;
          throw err;
        }
        if (response.status === 204) return null;
        return response.json();
      } catch (error) {
        console.error(`Fetch error from ${fullUrl}:`, error);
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

    // Global Toast System
    let globalToastTimeout;

    function showGlobalApi(message, isSuccess) {
      const globalApiStatusEl = document.getElementById('globalApiStatus');
      const globalApiStatusText = document.getElementById('globalApiStatusText');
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

    function showGlobalApiError(message) { showGlobalApi(message, false); }
    function showGlobalApiSuccess(message) { showGlobalApi(message, true); }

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
        if (e.matches) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        // Dispatch event for components to react
        window.dispatchEvent(new CustomEvent('theme:change', { detail: currentTheme }));
      }
    }

    function applyTheme(theme) {
      currentTheme = theme;
      if (theme === 'system') {
        const prefersDark = mediaQuery.matches;
        if (prefersDark) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } else if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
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

    // Initialize theme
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
      USER_DATA: 30 * 60 * 1000,       // 30 minutes
      DRAFT_DATA: 7 * 24 * 60 * 60 * 1000 // 7 days
    };

    const CacheManager = {
      // Generic cache operations
      set: function(key, data, duration = CACHE_DURATION.MASTER_DATA) {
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

      get: function(key, maxAge = null) {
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
          if (maxAge && (now - cacheItem.timestamp > maxAge)) {
            return null;
          }

          return cacheItem.data;
        } catch (e) {
          console.warn(`Failed to load cache ${key}:`, e);
          localStorage.removeItem(key);
          return null;
        }
      },

      isValid: function(key, maxAge = null) {
        const cached = this.get(key, maxAge);
        return cached !== null;
      },

      remove: function(key) {
        localStorage.removeItem(key);
      },

      clear: function() {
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
        // If we're on a specific view/edit page and tab becomes visible, reload to restore state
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

    // Expose utilities globally  
    window.SUQCD_UTILS = { getUserDisplayName };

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
            const refreshResponse = await fetch(getFullUrl('/api/auth/token/refresh/'), {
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
          'Authorization': `Bearer ${auth.access}`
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
        const response = await fetchFromAPIWithAuth('/api/auth/profile/', suppressErrors ? { suppressGlobalError: true } : {});
        console.log('Current user profile retrieved successfully');
        return response;
      } catch (error) {
        console.log('JWT auth failed, trying session auth fallback...');
        // If JWT auth fails, try session-based auth as fallback
        try {
          const sessionResponse = await fetchFromAPI('/api/auth/profile/', suppressErrors ? { suppressGlobalError: true } : {});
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
          await fetchFromAPI('/api/auth/profile/', suppressErrors ? { suppressGlobalError: true } : {});
          return true;
        } catch (error) {
          return false;
        }
      }
    };

    // Expose global functions
    window.fetchFromAPI = fetchFromAPI;
    window.fetchFromAPIWithAuth = fetchFromAPIWithAuth;
    window.showGlobalApiError = showGlobalApiError;
    window.showGlobalApiSuccess = showGlobalApiSuccess;

  }, []);

  return (
    <>
      {/* Global API Status Toast */}
      <div id="globalApiStatus" className="fixed top-20 right-4 z-[9999] px-4 py-3 rounded-lg shadow-lg text-white hidden">
        <div className="flex items-center gap-2">
          <span id="globalApiStatusText"></span>
          <button 
            id="globalApiStatusClose" 
            className="ml-2 text-white hover:text-gray-200"
            onClick={() => document.getElementById('globalApiStatus').classList.add('hidden')}
          >
            ×
          </button>
        </div>
      </div>
      
      {children}
    </>
  );
}