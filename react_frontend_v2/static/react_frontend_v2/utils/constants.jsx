// API Endpoints
window.SUQCD_API_ENDPOINTS = {
    // Authentication
    login: '/api/auth/login/',
    signup: '/api/auth/signup/',
    logout: '/api/auth/logout/',
    profile: '/api/auth/profile/',
    tokenRefresh: '/api/auth/token/refresh/',
    
    // Traceability
    shipments: '/api/trace/shipments/',
    grades: '/api/trace/grades/',
    lines: '/api/trace/lines/',
    truckTypes: '/api/trace/truck-types/',
    flavours: '/api/trace/flavours/',
    states: '/api/trace/states/',
    checkGrade: '/api/trace/check-grade/',
    checkExpiry: '/api/trace/check-expiry/',
    
    // Laboratory
    batches: '/api/lab/batches/',
    hourlyAnalysis: '/api/lab/hourly-analysis/',
};

// Cache durations
window.SUQCD_CACHE_DURATION = {
    MASTER_DATA: 4 * 60 * 60 * 1000, // 4 hours
    USER_DATA: 30 * 60 * 1000,       // 30 minutes
    DRAFT_DATA: 7 * 24 * 60 * 60 * 1000 // 7 days
};

// Common UI styles
window.SUQCD_STYLES = {
    card: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm dark:shadow-none',
    input: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors',
    button: {
        primary: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg transition-colors font-medium border border-blue-600 dark:border-blue-700',
        secondary: 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-lg transition-colors font-medium border border-gray-200 dark:border-gray-600',
        danger: 'bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 rounded-lg transition-colors font-medium border border-red-200 dark:border-red-700',
        success: 'bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg transition-colors font-medium border border-green-600 dark:border-green-700'
    },
    floatingLabel: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500',
    gradient: {
        success: 'bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600',
        error: 'bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border border-red-200 dark:border-red-700'
    }
};

// Routes
window.SUQCD_ROUTES = {
    LOGIN: '/v2/login/',
    SIGNUP: '/v2/signup/',
    LANDING: '/v2/',
    SHIPMENTS: '/v2/shipments/',
    CHECK_GRADE: '/v2/check-grade/',
    LABORATORY: '/v2/laboratory/',
    PASSWORD_RESET: '/v2/password-reset/',
    PASSWORD_RESET_CONFIRM: '/v2/password-reset-confirm/',
    DEMO: '/v2/demo/'
};