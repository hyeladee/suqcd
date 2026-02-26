// API utilities with authentication
import { config } from './config';

// Get API base URL from environment variable
const getApiBaseUrl = () => {
  return config.apiBaseUrl;
};

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// Token management
const AUTH_STORAGE_KEY = 'suqcd_auth';

interface AuthTokens {
  access: string;
  refresh: string;
}

export function getAuthTokens(): AuthTokens | null {
  if (typeof window === 'undefined') return null;
  try {
    const auth = localStorage.getItem(AUTH_STORAGE_KEY);
    return auth ? JSON.parse(auth) : null;
  } catch (e) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function setAuthTokens(tokens: AuthTokens): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(tokens));
}

export function removeAuthTokens(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

function isTokenExpired(token: string): boolean {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Date.now() >= payload.exp * 1000;
  } catch (e) {
    return true;
  }
}

// CSRF Token utility
function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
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

// Base API function with authentication
interface FetchOptions extends RequestInit {
  suppressGlobalError?: boolean;
}

export async function fetchFromAPI(endpoint: string, options: FetchOptions = {}): Promise<any> {
  const csrftoken = getCookie('csrftoken');
  const defaultHeaders: Record<string, string> = { 'Content-Type': 'application/json' };

  if (csrftoken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method?.toUpperCase() || '')) {
    defaultHeaders['X-CSRFToken'] = csrftoken;
  }

  const config: RequestInit = {
    ...options,
    headers: { ...defaultHeaders, ...options.headers },
    credentials: 'include',
  };

  // Construct full URL using environment variable
  const fullUrl = endpoint.startsWith('http') ? endpoint : `${getApiBaseUrl()}${endpoint}`;

  try {
    const response = await fetch(fullUrl, config);

    if (!response.ok) {
      let errorData: any;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { message: response.statusText };
      }

      const userMessage = getUserFriendlyErrorMessage(response.status, errorData);
      console.error(`API Error ${response.status} from ${fullUrl}:`, errorData);

      const err = new ApiError(userMessage, response.status, errorData);
      throw err;
    }

    if (response.status === 204) return null;
    return response.json();
  } catch (error) {
    console.error(`Fetch error from ${endpoint}:`, error);
    if (!(options.suppressGlobalError && error instanceof ApiError &&
         [404, 400, 403].includes(error.status))) {
      // In Next.js, we'll use toast notifications instead of global error display
      console.warn('API Error:', (error as Error).message);
    }
    throw error;
  }
}

export async function fetchFromAPIWithAuth(endpoint: string, options: FetchOptions = {}): Promise<any> {
  const auth = getAuthTokens();

  if (auth?.access) {
    // Check if access token is expired
    if (isTokenExpired(auth.access)) {
      console.log('Access token expired, attempting refresh...');
      try {
        const refreshResponse = await fetch(`${getApiBaseUrl()}/api/auth/token/refresh/`, {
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
          removeAuthTokens();
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth:logout'));
          }
          throw new ApiError('Authentication required', 401, {});
        }
      } catch (error) {
        console.error('Token refresh error:', error);
        removeAuthTokens();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth:logout'));
        }
        throw new ApiError('Authentication required', 401, {});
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

// User-friendly error messages
function getUserFriendlyErrorMessage(status: number, errorData: any): string {
  // First check if the API already provided a user-friendly error message
  if (errorData?.error) {
    return errorData.error;
  }

  // Extract message from various error data formats
  let detail = '';
  if (typeof errorData === 'string') {
    detail = errorData;
  } else if (errorData?.detail) {
    detail = errorData.detail;
  } else if (errorData?.message) {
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

// Authentication API functions
export interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  is_manager?: boolean;
  is_laboratory?: boolean;
  is_traceability?: boolean;
  groups?: string[];
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export async function loginUser(username: string, password: string): Promise<LoginResponse> {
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
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:login', { detail: response.user }));
      }
      return response;
    }
    console.error('Login failed for user:', username, 'Response:', response);
    throw new ApiError(response.error || 'Login failed', 400, response);
  } catch (error) {
    console.error('Login error for user:', username, error);
    throw error;
  }
}

export async function signupUser(userData: {
  username: string;
  password: string;
  email: string;
  first_name?: string;
  last_name?: string;
}): Promise<LoginResponse> {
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
    throw new ApiError(response.error || 'Signup failed', 400, response);
  } catch (error) {
    console.error('Signup error for user:', userData.username, error);
    throw error;
  }
}

export async function logoutUser(): Promise<void> {
  console.log('Logging out user...');
  const auth = getAuthTokens();
  if (auth?.refresh) {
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

export async function getCurrentUser(suppressErrors = false): Promise<{ user: User }> {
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

export async function isAuthenticated(suppressErrors = false): Promise<boolean> {
  // First check JWT tokens
  const auth = getAuthTokens();
  if (auth?.access && !isTokenExpired(auth.access)) {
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