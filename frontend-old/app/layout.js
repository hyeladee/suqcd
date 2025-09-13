import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/Toast';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "7up QC - Quality Control System",
  description: "Track shipments quality and hourly lab analysis with our comprehensive quality control system.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                // Initialize theme immediately
                const savedTheme = localStorage.getItem('theme') || 'system';
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                const shouldUseDark = savedTheme === 'dark' || (savedTheme === 'system' && prefersDark);
                document.documentElement.classList.toggle('dark', shouldUseDark);

                // Initialize all global utilities synchronously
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
                const API_BASE_URL = typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_BASE_URL || 
                  (typeof window !== 'undefined' && window.location.hostname === 'localhost' 
                    ? 'http://localhost:8000' 
                    : 'https://7up.fly.dev');

                // Helper function to ensure full URL
                const getFullUrl = (endpoint) => {
                  if (endpoint.startsWith('http')) {
                    return endpoint;
                  }
                  return API_BASE_URL + (endpoint.startsWith('/') ? endpoint : '/' + endpoint);
                };

                // Helper function to convert technical errors to user-friendly messages
                function getUserFriendlyErrorMessage(status, errorData) {
                  if (errorData && errorData.error) {
                    return errorData.error;
                  }
                  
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
                  
                  if (detail && !detail.includes('HTTP') && !detail.includes('status') && !detail.includes('code')) {
                    return detail;
                  }
                  
                  switch (status) {
                    case 400: return 'Invalid request. Please check your input and try again.';
                    case 401: return 'Authentication required. Please log in and try again.';
                    case 403: return 'You do not have permission to perform this action.';
                    case 404: return 'The requested resource was not found.';
                    case 409: return 'This action conflicts with existing data.';
                    case 422: return 'Invalid data provided. Please check your input.';
                    case 429: return 'Too many requests. Please wait a moment and try again.';
                    case 500: return 'A server error occurred. Please try again later.';
                    case 502:
                    case 503:
                    case 504: return 'The service is temporarily unavailable. Please try again later.';
                    default: return 'An unexpected error occurred. Please try again later.';
                  }
                }

                // Global Toast System
                let globalToastTimeout;

                function showGlobalApi(message, isSuccess) {
                  // Wait for DOM to be ready
                  const showToast = () => {
                    const globalApiStatusEl = document.getElementById('globalApiStatus');
                    const globalApiStatusText = document.getElementById('globalApiStatusText');
                    if (!globalApiStatusEl || !globalApiStatusText) {
                      // Retry after DOM is ready
                      setTimeout(showToast, 100);
                      return;
                    }
                    globalApiStatusText.textContent = message;
                    globalApiStatusEl.classList.remove('hidden');
                    globalApiStatusEl.classList.toggle('bg-green-600', !!isSuccess);
                    globalApiStatusEl.classList.toggle('bg-red-600', !isSuccess);
                    clearTimeout(globalToastTimeout);
                    globalToastTimeout = setTimeout(() => {
                      globalApiStatusEl.classList.add('hidden');
                    }, 5000);
                  };
                  
                  if (document.readyState === 'loading') {
                    document.addEventListener('DOMContentLoaded', showToast);
                  } else {
                    showToast();
                  }
                }

                function showGlobalApiError(message) { showGlobalApi(message, false); }
                function showGlobalApiSuccess(message) { showGlobalApi(message, true); }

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
                      
                      let userMessage = getUserFriendlyErrorMessage(response.status, errorData);
                      
                      if (!options.suppressGlobalError || response.status >= 500) {
                        console.error('API Error ' + response.status + ' from ' + fullUrl + ':', errorData);
                      }
                      
                      const err = new Error(userMessage);
                      err.status = response.status;
                      err.data = errorData;
                      throw err;
                    }
                    if (response.status === 204) return null;
                    return response.json();
                  } catch (error) {
                    console.error('Fetch error from ' + fullUrl + ':', error);
                    if (!(options && options.suppressGlobalError && (error.status === 404 || error.status === 400 || error.status === 403))) {
                      showGlobalApiError(error.message);
                    }
                    throw error;
                  }
                }

                // Enhanced Theme Management
                let currentTheme = savedTheme;
                let mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

                function handleSystemThemeChange(e) {
                  if (currentTheme === 'system') {
                    document.documentElement.classList.toggle('dark', e.matches);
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

                // Initialize theme listener
                mediaQuery.addEventListener('change', handleSystemThemeChange);

                // Enhanced offline caching system for master data
                const CACHE_DURATION = {
                  MASTER_DATA: 4 * 60 * 60 * 1000, // 4 hours
                  USER_DATA: 30 * 60 * 1000,       // 30 minutes
                  DRAFT_DATA: 7 * 24 * 60 * 60 * 1000 // 7 days
                };

                const CacheManager = {
                  set: function(key, data, duration) {
                    duration = duration || CACHE_DURATION.MASTER_DATA;
                    try {
                      const cacheItem = {
                        data: data,
                        timestamp: Date.now(),
                        expires: Date.now() + duration
                      };
                      localStorage.setItem(key, JSON.stringify(cacheItem));
                      return true;
                    } catch (e) {
                      console.warn('Failed to cache ' + key + ':', e);
                      return false;
                    }
                  },

                  get: function(key, maxAge) {
                    try {
                      const cached = localStorage.getItem(key);
                      if (!cached) return null;

                      const cacheItem = JSON.parse(cached);
                      const now = Date.now();
                      
                      if (cacheItem.expires && now > cacheItem.expires) {
                        localStorage.removeItem(key);
                        return null;
                      }

                      if (maxAge && (now - cacheItem.timestamp > maxAge)) {
                        return null;
                      }

                      return cacheItem.data;
                    } catch (e) {
                      console.warn('Failed to load cache ' + key + ':', e);
                      localStorage.removeItem(key);
                      return null;
                    }
                  },

                  isValid: function(key, maxAge) {
                    const cached = this.get(key, maxAge);
                    return cached !== null;
                  },

                  remove: function(key) {
                    localStorage.removeItem(key);
                  },

                  clear: function() {
                    const keys = Object.keys(localStorage);
                    keys.forEach(function(key) {
                      if (key.startsWith('suqcd_')) {
                        localStorage.removeItem(key);
                      }
                    });
                  }
                };

                // User display utility
                function getUserDisplayName(user) {
                  if (!user) return '';
                  
                  let displayName = '';
                  if (user.first_name && user.first_name.trim()) {
                    displayName = user.first_name.trim();
                  } else if (user.username) {
                    displayName = user.username;
                  }
                  
                  if (displayName) {
                    return displayName.charAt(0).toUpperCase() + displayName.slice(1).toLowerCase();
                  }
                  
                  return '';
                }

                // Authentication utilities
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
                async function fetchFromAPIWithAuth(endpoint, options) {
                  options = options || {};
                  const auth = getAuthTokens();
                  
                  if (auth && auth.access) {
                    if (isTokenExpired(auth.access)) {
                      console.log('Access token expired, attempting refresh...');
                      try {
                        const refreshResponse = await fetch(getFullUrl('/api/auth/token/refresh/'), {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ refresh: auth.refresh })
                        });
                        
                        if (refreshResponse.ok) {
                          const refreshData = await refreshResponse.json();
                          const newAuth = { access: refreshData.access, refresh: auth.refresh };
                          setAuthTokens(newAuth);
                          auth.access = refreshData.access;
                          console.log('Token refresh successful');
                        } else {
                          console.error('Token refresh failed:', refreshResponse.status, refreshResponse.statusText);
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
                    
                    options.headers = options.headers || {};
                    options.headers['Authorization'] = 'Bearer ' + auth.access;
                  }
                  
                  return fetchFromAPI(endpoint, options);
                }
                
                // Authentication API functions
                async function loginUser(username, password) {
                  console.log('Attempting login for user:', username);
                  try {
                    const response = await fetchFromAPI('/api/auth/login/', {
                      method: 'POST',
                      body: JSON.stringify({ username: username, password: password })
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
                    }
                  }
                  removeAuthTokens();
                  window.dispatchEvent(new CustomEvent('auth:logout'));
                  console.log('User logged out successfully');
                }
                
                async function getCurrentUser(suppressErrors) {
                  console.log('Getting current user profile...');
                  try {
                    const response = await fetchFromAPIWithAuth('/api/auth/profile/', suppressErrors ? { suppressGlobalError: true } : {});
                    console.log('Current user profile retrieved successfully');
                    return response;
                  } catch (error) {
                    console.log('JWT auth failed, trying session auth fallback...');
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

                async function isAuthenticated(suppressErrors) {
                  const auth = getAuthTokens();
                  if (auth && auth.access && !isTokenExpired(auth.access)) {
                    return true;
                  }
                  
                  try {
                    await fetchFromAPI('/api/auth/profile/', suppressErrors ? { suppressGlobalError: true } : {});
                    return true;
                  } catch (error) {
                    return false;
                  }
                }

                // Expiry date calculation functions
                function computeBestBeforeDate(flavourObj, prodDateISO) {
                  if (!flavourObj || !prodDateISO) throw new Error('Invalid args to computeBestBeforeDate');
                  const containerCode = getContainerCodeFromFlavour(flavourObj);
                  const isMD = String(flavourObj.flavour || '').toUpperCase() === 'MD';
                  const isAQF = String(flavourObj.flavour || '').toUpperCase() === 'AQF';
                  const prodDate = parseISODate(prodDateISO);

                  if (containerCode === 'PET') {
                    if (isAQF) {
                      const oneYearLater = addMonths(prodDate, 12);
                      const minusOneDay = addDays(oneYearLater, -1);
                      return formatISODate(minusOneDay);
                    } else {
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
                    const lastToken = display.split(/\\s+/).pop().toUpperCase();
                    if (lastToken === 'PET' || lastToken === 'RGB') return lastToken;
                  }
                  return undefined;
                }

                function parseISODate(iso) {
                  const parts = iso.split('-').map(Number);
                  return new Date(parts[0], parts[1] - 1, parts[2]);
                }
                function formatISODate(date) {
                  const y = date.getFullYear();
                  const m = String(date.getMonth() + 1).padStart(2, '0');
                  const d = String(date.getDate()).padStart(2, '0');
                  return y + '-' + m + '-' + d;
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

                // Expose all utilities globally - SYNCHRONOUSLY AVAILABLE
                window.SUQCD_THEME = {
                  toggle: toggleTheme,
                  apply: applyTheme,
                  current: getCurrentTheme
                };

                window.SUQCD_AUTH = {
                  login: loginUser,
                  signup: signupUser,
                  logout: logoutUser,
                  getCurrentUser: getCurrentUser,
                  getTokens: getAuthTokens,
                  isAuthenticated: isAuthenticated
                };

                window.SUQCD_CACHE = {
                  manager: CacheManager,
                  DURATION: CACHE_DURATION
                };

                window.SUQCD_UTILS = { 
                  getUserDisplayName: getUserDisplayName 
                };

                window.SUQCD_EXPIRY = { 
                  computeBestBeforeDate: computeBestBeforeDate 
                };

                window.fetchFromAPI = fetchFromAPI;
                window.fetchFromAPIWithAuth = fetchFromAPIWithAuth;
                window.showGlobalApiError = showGlobalApiError;
                window.showGlobalApiSuccess = showGlobalApiSuccess;

                console.log('SUQCD globals initialized synchronously');
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} h-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 antialiased`}
      >
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
