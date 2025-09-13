// API Configuration for NextJS Frontend

// Base API URL - Django backend
export const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-domain.com'  // Update this for production
  : 'http://localhost:8000';

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  auth: {
    login: `${API_BASE_URL}/api/auth/login/`,
    signup: `${API_BASE_URL}/api/auth/signup/`,
    logout: `${API_BASE_URL}/api/auth/logout/`,
    profile: `${API_BASE_URL}/api/auth/profile/`,
    passwordReset: `${API_BASE_URL}/api/auth/password-reset/`,
    tokenRefresh: `${API_BASE_URL}/api/auth/token/refresh/`,
  },
  
  // Traceability
  trace: {
    checkGrade: `${API_BASE_URL}/api/trace/check-grade/`,
    grades: `${API_BASE_URL}/api/trace/grades/`,
    lines: `${API_BASE_URL}/api/trace/lines/`,
    flavours: `${API_BASE_URL}/api/trace/flavours/`,
    shipments: `${API_BASE_URL}/api/trace/shipments/`,
    batches: `${API_BASE_URL}/api/trace/batches/`,
  },
  
  // Laboratory
  lab: {
    analyses: `${API_BASE_URL}/api/lab/analyses/`,
    samples: `${API_BASE_URL}/api/lab/samples/`,
    results: `${API_BASE_URL}/api/lab/results/`,
  }
};

export default API_ENDPOINTS;