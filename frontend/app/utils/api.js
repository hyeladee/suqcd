// API Configuration and utilities
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 
  (typeof window !== 'undefined' && window.location.hostname === 'localhost' 
    ? 'http://localhost:8000' 
    : 'https://7up.fly.dev');

// Helper function to ensure full URL
export const getFullUrl = (endpoint) => {
  if (endpoint.startsWith('http')) {
    return endpoint;
  }
  return API_BASE_URL + (endpoint.startsWith('/') ? endpoint : '/' + endpoint);
};

// CSRF Token utility
export function getCookie(name) {
  if (typeof window === 'undefined') return null;
  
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

// Helper function to convert technical errors to user-friendly messages
export function getUserFriendlyErrorMessage(status, errorData) {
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

// Global API Function
export async function fetchFromAPI(endpoint, options = {}) {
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
    throw error;
  }
}