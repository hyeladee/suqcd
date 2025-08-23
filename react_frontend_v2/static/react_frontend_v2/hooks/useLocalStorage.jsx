// Local Storage hook for persistent state

function useLocalStorage(key, initialValue) {
    // Get from local storage then parse stored json or return initialValue
    const [storedValue, setStoredValue] = React.useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.warn(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    // Return a wrapped version of useState's setter function that persists the new value to localStorage
    const setValue = (value) => {
        try {
            // Allow value to be a function so we have the same API as useState
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.warn(`Error setting localStorage key "${key}":`, error);
        }
    };

    // Remove value from localStorage
    const removeValue = () => {
        try {
            window.localStorage.removeItem(key);
            setStoredValue(initialValue);
        } catch (error) {
            console.warn(`Error removing localStorage key "${key}":`, error);
        }
    };

    return [storedValue, setValue, removeValue];
}

// Theme management hook
function useTheme() {
    const [theme, setTheme] = useLocalStorage('theme', 'system');

    // Enhanced Theme Management
    const mediaQuery = React.useMemo(() => window.matchMedia('(prefers-color-scheme: dark)'), []);

    const applyTheme = React.useCallback((newTheme) => {
        if (newTheme === 'system') {
            const prefersDark = mediaQuery.matches;
            document.documentElement.classList.toggle('dark', prefersDark);
        } else {
            document.documentElement.classList.toggle('dark', newTheme === 'dark');
        }
        setTheme(newTheme);
        // Dispatch event for components to react
        window.dispatchEvent(new CustomEvent('theme:change', { detail: newTheme }));
    }, [mediaQuery, setTheme]);

    const toggleTheme = React.useCallback(() => {
        const themes = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(theme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        applyTheme(nextTheme);
    }, [theme, applyTheme]);

    // Listen for OS theme changes
    React.useEffect(() => {
        const handleSystemThemeChange = (e) => {
            if (theme === 'system') {
                document.documentElement.classList.toggle('dark', e.matches);
                // Dispatch event for components to react
                window.dispatchEvent(new CustomEvent('theme:change', { detail: theme }));
            }
        };

        mediaQuery.addEventListener('change', handleSystemThemeChange);
        return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
    }, [theme, mediaQuery]);

    // Apply theme on mount
    React.useEffect(() => {
        applyTheme(theme);
    }, []);

    return {
        theme,
        setTheme: applyTheme,
        toggleTheme
    };
}

// App state persistence utilities
function useAppState(key = 'suqcd_app_state') {
    const [appState, setAppState, removeAppState] = useLocalStorage(key, null);

    const saveAppState = React.useCallback((view, data = {}) => {
        const state = {
            currentView: view,
            data,
            timestamp: Date.now(),
            url: window.location.hash
        };
        setAppState(state);
    }, [setAppState]);

    const loadAppState = React.useCallback(() => {
        if (appState && appState.timestamp) {
            // Only restore if less than 1 hour old
            if (Date.now() - appState.timestamp < 60 * 60 * 1000) {
                return appState;
            }
        }
        return null;
    }, [appState]);

    return {
        saveAppState,
        loadAppState,
        clearAppState: removeAppState
    };
}

// Expose globally
window.SUQCD_HOOKS = window.SUQCD_HOOKS || {};
window.SUQCD_HOOKS.useLocalStorage = useLocalStorage;
window.SUQCD_HOOKS.useTheme = useTheme;
window.SUQCD_HOOKS.useAppState = useAppState;