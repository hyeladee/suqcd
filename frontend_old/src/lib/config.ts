// Configuration utilities

export const config = {
  // API configuration
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000',

  // Environment checks
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',

  // Debug helper
  getDebugInfo: () => ({
    apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000',
    nodeEnv: process.env.NODE_ENV,
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production'
  })
};

// Log configuration in development
if (config.isDevelopment && typeof window !== 'undefined') {
  console.log('SUQCD Configuration:', config.getDebugInfo());
}