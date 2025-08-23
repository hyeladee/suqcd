// Global API utilities extracted from base_react.html

// CSRF Token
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

function showGlobalApiError(message) { showGlobalApi(message, false); }
function showGlobalApiSuccess(message) { showGlobalApi(message, true); }

if (globalApiStatusClose) {
    globalApiStatusClose.addEventListener('click', () => globalApiStatusEl.classList.add('hidden'));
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
                const refreshResponse = await fetch(window.SUQCD_API_ENDPOINTS.tokenRefresh, {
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

// Enhanced offline caching system for master data
const CacheManager = {
    // Generic cache operations
    set: function(key, data, duration = window.SUQCD_CACHE_DURATION.MASTER_DATA) {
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

// Expose globally
window.SUQCD_API = {
    fetchFromAPI,
    fetchFromAPIWithAuth,
    showGlobalApiError,
    showGlobalApiSuccess,
    CacheManager,
    getAuthTokens,
    setAuthTokens,
    removeAuthTokens,
    isTokenExpired
};