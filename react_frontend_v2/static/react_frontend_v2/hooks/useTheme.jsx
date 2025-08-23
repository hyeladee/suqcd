// Theme management hook

function useTheme() {
    const [theme, setTheme] = React.useState(() => {
        return localStorage.getItem('theme') || 'system';
    });

    // Apply theme changes
    const applyTheme = React.useCallback((newTheme) => {
        setTheme(newTheme);
        if (window.SUQCD_THEME && window.SUQCD_THEME.apply) {
            window.SUQCD_THEME.apply(newTheme);
        }
    }, []);

    // Toggle through themes
    const toggleTheme = React.useCallback(() => {
        const themes = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(theme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        applyTheme(nextTheme);
    }, [theme, applyTheme]);

    // Get current effective theme (resolves 'system' to actual theme)
    const getCurrentTheme = React.useCallback(() => {
        if (window.SUQCD_THEME && window.SUQCD_THEME.current) {
            return window.SUQCD_THEME.current();
        }
        return theme;
    }, [theme]);

    // Listen for theme changes from other sources
    React.useEffect(() => {
        const handleThemeChange = (event) => {
            setTheme(event.detail);
        };

        window.addEventListener('theme:change', handleThemeChange);
        return () => window.removeEventListener('theme:change', handleThemeChange);
    }, []);

    return {
        theme,
        setTheme: applyTheme,
        toggleTheme,
        getCurrentTheme
    };
}

// Expose globally
window.SUQCD_HOOKS = window.SUQCD_HOOKS || {};
window.SUQCD_HOOKS.useTheme = useTheme;