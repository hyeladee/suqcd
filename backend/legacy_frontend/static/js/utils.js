// --- THEME MANAGEMENT ---
/**
 * Applies a theme to the document and saves it to local storage.
 * @param {string} theme - The theme to apply ('light', 'dark', or 'system').
 */
function applyTheme(theme) {
    if (theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-bs-theme', prefersDark ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', prefersDark);
    } else {
        document.documentElement.setAttribute('data-bs-theme', theme);
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }
    localStorage.setItem('theme', theme);
    updateThemeButton(theme);
}

/**
 * Toggles between light, dark, and system themes.
 */
function toggleTheme() {
    const currentTheme = localStorage.getItem('theme') || 'system';
    let newTheme;
    
    switch (currentTheme) {
        case 'light':
            newTheme = 'dark';
            break;
        case 'dark':
            newTheme = 'system';
            break;
        default:
            newTheme = 'light';
            break;
    }
    
    applyTheme(newTheme);
}

/**
 * Updates the theme toggle button with appropriate icon and text.
 * @param {string} theme - Current theme mode.
 */
function updateThemeButton(theme) {
    const button = document.getElementById('theme-toggler');
    if (!button) return;
    
    let icon, text;
    switch (theme) {
        case 'light':
            icon = '☀️';
            text = 'Light';
            break;
        case 'dark':
            icon = '🌙';
            text = 'Dark';
            break;
        default:
            icon = '💻';
            text = 'System';
            break;
    }
    
    button.innerHTML = `${icon} <span class="hidden sm:inline">${text}</span>`;
}

/**
 * Initializes the theme based on user preference or system settings.
 */
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'system';
    applyTheme(savedTheme);
    
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        const currentTheme = localStorage.getItem('theme') || 'system';
        if (currentTheme === 'system') {
            applyTheme('system');
        }
    });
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
            else if (Array.isArray(errorData) && errorData.length > 0) {
                const first = errorData[0];
                detail = typeof first === 'string' ? first : JSON.stringify(first);
            }
            else if (typeof errorData === 'object' && errorData !== null) {
                // Build a compact summary of all field errors
                const parts = [];
                for (const [k, v] of Object.entries(errorData)) {
                    if (Array.isArray(v)) {
                        if (v.length && typeof v[0] === 'object') parts.push(`${k}: ${JSON.stringify(v[0])}`);
                        else parts.push(`${k}: ${v[0]}`);
                    } else if (typeof v === 'object') {
                        parts.push(`${k}: ${JSON.stringify(v)}`);
                    } else {
                        parts.push(`${k}: ${v}`);
                    }
                }
                if (parts.length) detail = parts.join('; ');
            } else if (errorData.message) detail = errorData.message;
            const err = new Error(`API Error (${response.status}): ${detail}`);
            err.status = response.status;
            err.data = errorData;
            throw err;
        }
        if (response.status === 204) return null; // Handle 204 No Content
        return response.json();
    } catch (error) {
        console.error(`Fetch error from ${endpoint}:`, error);
        if (!(options && options.suppressGlobalError && (error.status === 404 || error.status === 400))) {
            showGlobalApiError(error.message);
        }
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
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    
    // Setup theme button if it exists
    const themeButton = document.getElementById('theme-toggler');
    if (themeButton) {
        themeButton.addEventListener('click', toggleTheme);
    }
});

// --- EXPIRY DATE CALCULATION (Frontend implementation of backend logic) ---
/**
 * Computes Best Before date based on flavour and production date.
 * Rules:
 * - PET: bb = prod_date + 6 months - 1 day
 * - PET + AQF: bb = prod_date + 12 months - 1 day (exception for AQF flavour)
 * - RGB and flavour.flavour != 'MD': bb = last day of month of (prod_date + 9 months)
 * - flavour.flavour == 'MD': bb = last day of month of (prod_date + 12 months)
 * @param {object} flavourObj Flavour object from API
 * @param {string} prodDateISO YYYY-MM-DD
 * @returns {string} YYYY-MM-DD
 */
function computeBestBeforeDate(flavourObj, prodDateISO) {
    if (!flavourObj || !prodDateISO) throw new Error('Invalid args to computeBestBeforeDate');
    const containerCode = getContainerCodeFromFlavour(flavourObj);
    const isMD = String(flavourObj.flavour || '').toUpperCase() === 'MD';
    const isAQF = String(flavourObj.flavour || '').toUpperCase() === 'AQF';
    const prodDate = parseISODate(prodDateISO);

    if (containerCode === 'PET') {
        if (isAQF) {
            // AQF exception: PET container but 1 year instead of 6 months
            const oneYearLater = addMonths(prodDate, 12);
            const minusOneDay = addDays(oneYearLater, -1);
            return formatISODate(minusOneDay);
        } else {
            // Regular PET: 6 months - 1 day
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

    // Fallback: treat as PET-like (6 months)
    const sixMonthsLater = addMonths(prodDate, 6);
    const minusOneDay = addDays(sixMonthsLater, -1);
    return formatISODate(minusOneDay);
}

function getContainerCodeFromFlavour(flavourObj) {
    // Prefer explicit field if present
    if (flavourObj.container_code && typeof flavourObj.container_code === 'string') {
        return flavourObj.container_code.toUpperCase();
    }
    // Some backends may expose nested container object
    if (flavourObj.container && typeof flavourObj.container === 'object' && flavourObj.container.container) {
        return String(flavourObj.container.container).toUpperCase();
    }
    // Fallback: parse from display_name (e.g., "7UP 500 PET")
    const display = String(flavourObj.display_name || '').trim();
    if (display) {
        const lastToken = display.split(/\s+/).pop().toUpperCase();
        if (lastToken === 'PET' || lastToken === 'RGB') return lastToken;
    }
    // As a last resort, return undefined
    return undefined;
}

function parseISODate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
}
function formatISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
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

// Expose for global usage
window.SUQCD_EXPIRY = { computeBestBeforeDate };
