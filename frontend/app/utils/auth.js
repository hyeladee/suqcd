import { fetchFromAPI, getFullUrl } from './api.js';

// Authentication utilities
const AUTH_STORAGE_KEY = 'suqcd_auth';

export function getAuthTokens() {
  if (typeof window === 'undefined') return null;
  
  try {
    const auth = localStorage.getItem(AUTH_STORAGE_KEY);
    return auth ? JSON.parse(auth) : null;
  } catch (e) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function setAuthTokens(tokens) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(tokens));
}

export function removeAuthTokens() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Date.now() >= payload.exp * 1000;
  } catch (e) {
    return true;
  }
}

// Enhanced API function with JWT authentication
export async function fetchFromAPIWithAuth(endpoint, options = {}) {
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
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth:logout'));
          }
          throw new Error('Authentication required');
        }
      } catch (error) {
        console.error('Token refresh error:', error);
        removeAuthTokens();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth:logout'));
        }
        throw new Error('Authentication required');
      }
    }
    
    options.headers = options.headers || {};
    options.headers['Authorization'] = `Bearer ${auth.access}`;
  }
  
  return fetchFromAPI(endpoint, options);
}

// Authentication API functions
export async function loginUser(username, password) {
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
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:login', { detail: response.user }));
      }
      return response;
    }
    console.error('Login failed for user:', username, 'Response:', response);
    throw new Error(response.error || 'Login failed');
  } catch (error) {
    console.error('Login error for user:', username, error);
    throw error;
  }
}

export async function signupUser(userData) {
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
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:login', { detail: response.user }));
      }
      return response;
    }
    console.error('Signup failed for user:', userData.username, 'Response:', response);
    throw new Error(response.error || 'Signup failed');
  } catch (error) {
    console.error('Signup error for user:', userData.username, error);
    throw error;
  }
}

export async function logoutUser() {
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
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('auth:logout'));
  }
  console.log('User logged out successfully');
}

export async function getCurrentUser(suppressErrors = false) {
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

export async function isAuthenticated(suppressErrors = false) {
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