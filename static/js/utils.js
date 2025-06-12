// Global utility functions shared across all pages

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
const globalApiStatusToast = new bootstrap.Toast(globalApiStatusEl, { delay: 5000 });

function showGlobalApiError(message) {
    globalApiStatusText.textContent = message;
    globalApiStatusEl.classList.remove('bg-success');
    globalApiStatusEl.classList.add('bg-danger');
    globalApiStatusToast.show();
}

function showGlobalApiSuccess(message) {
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

    options.headers = { ...defaultHeaders, ...options.headers };
    options.credentials = 'include';

    try {
      const response = await fetch(endpoint, options);
      if (!response.ok) {
        let errorData;
        try { errorData = await response.json(); } catch (e) { errorData = { message: response.statusText }; }
        console.error("API Response Error Data:", errorData);

        // Comprehensive error message parsing from DRF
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
      // Handle 204 No Content response
      if (response.status === 204) return null;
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