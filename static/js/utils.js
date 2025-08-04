// --- THEME MANAGEMENT ---
/**
 * Applies a theme to the document and saves it to local storage.
 * @param {string} theme - The theme to apply ('light' or 'dark').
 */
function applyTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('theme', theme);
}

/**
 * Toggles between light and dark themes.
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-bs-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

/**
 * Initializes the theme based on user preference or system settings.
 */
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme) {
        applyTheme(savedTheme);
    } else {
        applyTheme(prefersDark ? 'dark' : 'light');
    }
}

// --- API & UTILITIES ---

/**
 * Retrieves a cookie value by name.
 * @param {string} name The name of the cookie to retrieve.
 * @returns {string|null} The cookie value or null if not found.
 */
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

// --- Global Toast Notification System ---
const globalApiStatusEl = document.getElementById('globalApiStatus');
const globalApiStatusText = document.getElementById('globalApiStatusText');
const globalApiStatusToast = globalApiStatusEl ? new bootstrap.Toast(globalApiStatusEl, { delay: 5000 }) : null;

function showGlobalApiError(message) {
    if (!globalApiStatusToast) return;
    globalApiStatusText.textContent = message;
    globalApiStatusEl.classList.remove('bg-success');
    globalApiStatusEl.classList.add('bg-danger');
    globalApiStatusToast.show();
}

function showGlobalApiSuccess(message) {
    if (!globalApiStatusToast) return;
    globalApiStatusText.textContent = message;
    globalApiStatusEl.classList.remove('bg-danger');
    globalApiStatusEl.classList.add('bg-success');
    globalApiStatusToast.show();
}

/**
 * A wrapper for the fetch API that handles CSRF tokens, headers, and error parsing.
 * @param {string} endpoint The API endpoint to call.
 * @param {object} options The options object for the fetch call.
 * @returns {Promise<any>} The JSON response from the API.
 */
async function fetchFromAPI(endpoint, options = {}) {
    const csrftoken = getCookie('csrftoken');
    const defaultHeaders = { 'Content-Type': 'application/json' };

    if (csrftoken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method?.toUpperCase())) {
        defaultHeaders['X-CSRFToken'] = csrftoken;
    }

    // Auto-inject user_id for batch creation requests
    if (endpoint.includes('/api/lab/batches/') && options.method?.toUpperCase() === 'POST' && options.body) {
        try {
            const bodyData = JSON.parse(options.body);
            if (window.SUQCD_USER_DATA && window.SUQCD_USER_DATA.id && !bodyData.user_id) {
                bodyData.user_id = window.SUQCD_USER_DATA.id;
                options.body = JSON.stringify(bodyData);
                console.log('Auto-injected user_id into batch request:', bodyData);
            }
        } catch (e) {
            console.warn('Could not auto-inject user_id:', e);
        }
    }

    options.headers = { ...defaultHeaders, ...options.headers };
    options.credentials = 'include';

    try {
        const response = await fetch(endpoint, options);
        if (!response.ok) {
            let errorData;
            try { errorData = await response.json(); } catch (e) { errorData = { message: response.statusText }; }
            
            let detail = 'Unknown API error';
            if (typeof errorData === 'string') detail = errorData;
            else if (errorData.detail) detail = errorData.detail;
            else if (Array.isArray(errorData) && errorData.length > 0 && typeof errorData[0] === 'string') detail = errorData[0];
            else if (typeof errorData === 'object' && errorData !== null) {
                const fieldErrorKey = Object.keys(errorData)[0];
                if (fieldErrorKey && Array.isArray(errorData[fieldErrorKey])) {
                    detail = `${fieldErrorKey}: ${errorData[fieldErrorKey][0]}`;
                } else if (fieldErrorKey) {
                    detail = `${fieldErrorKey}: ${errorData[fieldErrorKey]}`;
                }
            } else if (errorData.message) detail = errorData.message;
            throw new Error(`API Error (${response.status}): ${detail}`);
        }
        if (response.status === 204) return null; // Handle 204 No Content
        return response.json();
    } catch (error) {
        console.error(`Fetch error from ${endpoint}:`, error);
        showGlobalApiError(error.message);
        throw error;
    }
}

/**
 * Debounce function to limit how often a function gets called.
 * @param {function} func The function to debounce.
 * @param {number} wait The delay in milliseconds.
 * @returns {function} The debounced function.
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Initializes a TomSelect instance on a given element.
 * @param {string} selector - The CSS selector for the element.
 * @param {object} options - Optional TomSelect configuration.
 * @returns {TomSelect|null}
 */
function initializeTomSelect(selector, options = {}) {
    const el = document.querySelector(selector);
    if (el) {
        return new TomSelect(el, {
            create: false,
            sortField: { field: "text", direction: "asc" },
            ...options
        });
    }
    return null;
}

// --- Initialize Theme on page load ---
document.addEventListener('DOMContentLoaded', initializeTheme);
