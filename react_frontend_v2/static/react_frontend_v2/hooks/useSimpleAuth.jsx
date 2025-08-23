// Simple Auth Hook - for debugging

function useSimpleAuth() {
    const [user, setUser] = React.useState(null);
    const [authChecking, setAuthChecking] = React.useState(false);
    const [isAuthenticated, setIsAuthenticated] = React.useState(false);

    // Simple check that doesn't make API calls
    React.useEffect(() => {
        console.log('Simple auth hook mounted');
        setAuthChecking(false);
        setIsAuthenticated(false);
        setUser(null);
    }, []);

    return {
        user,
        isAuthenticated,
        authChecking,
        login: () => Promise.resolve(),
        signup: () => Promise.resolve(),
        logout: () => Promise.resolve(),
        getCurrentUser: () => Promise.resolve(),
        checkAuthentication: () => Promise.resolve(false)
    };
}

// Expose globally
window.SUQCD_HOOKS = window.SUQCD_HOOKS || {};
window.SUQCD_HOOKS.useSimpleAuth = useSimpleAuth;