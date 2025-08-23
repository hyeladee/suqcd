// Authentication hook

function useAuth() {
    const [user, setUser] = React.useState(null);
    const [authChecking, setAuthChecking] = React.useState(true);
    const [isAuthenticated, setIsAuthenticated] = React.useState(false);

    // Authentication API functions
    const loginUser = async (username, password) => {
        console.log('Attempting login for user:', username);
        try {
            const response = await window.SUQCD_API.fetchFromAPI(window.SUQCD_API_ENDPOINTS.login, {
                method: 'POST',
                body: JSON.stringify({ username, password })
            });
            
            if (response.access) {
                console.log('Login successful for user:', username);
                window.SUQCD_API.setAuthTokens({
                    access: response.access,
                    refresh: response.refresh
                });
                setUser(response.user);
                setIsAuthenticated(true);
                window.dispatchEvent(new CustomEvent('auth:login', { detail: response.user }));
                return response;
            }
            console.error('Login failed for user:', username, 'Response:', response);
            throw new Error(response.error || 'Login failed');
        } catch (error) {
            console.error('Login error for user:', username, error);
            throw error;
        }
    };
    
    const signupUser = async (userData) => {
        console.log('Attempting signup for user:', userData.username);
        try {
            const response = await window.SUQCD_API.fetchFromAPI(window.SUQCD_API_ENDPOINTS.signup, {
                method: 'POST',
                body: JSON.stringify(userData)
            });
            
            if (response.access) {
                console.log('Signup successful for user:', userData.username);
                window.SUQCD_API.setAuthTokens({
                    access: response.access,
                    refresh: response.refresh
                });
                setUser(response.user);
                setIsAuthenticated(true);
                window.dispatchEvent(new CustomEvent('auth:login', { detail: response.user }));
                return response;
            }
            console.error('Signup failed for user:', userData.username, 'Response:', response);
            throw new Error(response.error || 'Signup failed');
        } catch (error) {
            console.error('Signup error for user:', userData.username, error);
            throw error;
        }
    };
    
    const logoutUser = async () => {
        console.log('Logging out user...');
        const auth = window.SUQCD_API.getAuthTokens();
        if (auth && auth.refresh) {
            try {
                await window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.logout, {
                    method: 'POST',
                    body: JSON.stringify({ refresh: auth.refresh })
                });
                console.log('Logout API call successful');
            } catch (e) {
                console.warn('Logout API call failed (ignoring):', e);
                // Ignore logout API errors
            }
        }
        window.SUQCD_API.removeAuthTokens();
        setUser(null);
        setIsAuthenticated(false);
        window.dispatchEvent(new CustomEvent('auth:logout'));
        console.log('User logged out successfully');
    };
    
    const getCurrentUser = async (suppressErrors = false) => {
        console.log('Getting current user profile...');
        try {
            // First try with JWT authentication
            const response = await window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.profile, suppressErrors ? { suppressGlobalError: true } : {});
            console.log('Current user profile retrieved successfully');
            setUser(response.user);
            setIsAuthenticated(true);
            return response;
        } catch (error) {
            console.log('JWT auth failed, trying session auth fallback...');
            // If JWT auth fails, try session-based auth as fallback
            try {
                const sessionResponse = await window.SUQCD_API.fetchFromAPI(window.SUQCD_API_ENDPOINTS.profile, suppressErrors ? { suppressGlobalError: true } : {});
                console.log('Current user profile retrieved via session auth');
                setUser(sessionResponse.user);
                setIsAuthenticated(true);
                return sessionResponse;
            } catch (sessionError) {
                if (!suppressErrors) {
                    console.error('Both JWT and session auth failed:', sessionError);
                }
                window.SUQCD_API.removeAuthTokens();
                setUser(null);
                setIsAuthenticated(false);
                throw sessionError;
            }
        }
    };

    const checkAuthentication = async (suppressErrors = false) => {
        // First check JWT tokens
        const auth = window.SUQCD_API.getAuthTokens();
        if (auth && auth.access && !window.SUQCD_API.isTokenExpired(auth.access)) {
            return true;
        }
        
        // If no valid JWT tokens, try session-based auth
        try {
            await window.SUQCD_API.fetchFromAPI(window.SUQCD_API_ENDPOINTS.profile, suppressErrors ? { suppressGlobalError: true } : {});
            return true;
        } catch (error) {
            return false;
        }
    };

    // Check authentication on mount
    React.useEffect(() => {
        const checkAuth = async () => {
            console.log('Starting auth check...');
            let timeoutId = null;
            
            try {
                // Add a timeout to prevent infinite loading
                timeoutId = setTimeout(() => {
                    console.warn('Auth check taking too long, proceeding without auth');
                    setIsAuthenticated(false);
                    setUser(null);
                    setAuthChecking(false);
                }, 5000); // 5 second timeout (reduced)

                // Check if APIs are available first
                if (!window.SUQCD_API || !window.SUQCD_API_ENDPOINTS) {
                    console.warn('API not available, proceeding without auth');
                    setIsAuthenticated(false);
                    setUser(null);
                    setAuthChecking(false);
                    return;
                }

                // For now, skip auth check to test page loading
                console.log('Skipping auth check for debugging');
                setIsAuthenticated(false);
                setUser(null);
                setAuthChecking(false);
                return;

                const isAuth = await checkAuthentication(true);
                
                if (timeoutId) {
                    clearTimeout(timeoutId);
                    timeoutId = null;
                }
                
                if (!isAuth) {
                    console.log('Not authenticated');
                    setIsAuthenticated(false);
                    setUser(null);
                } else {
                    console.log('Authenticated, getting user profile...');
                    await getCurrentUser(true);
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                setIsAuthenticated(false);
                setUser(null);
            } finally {
                if (timeoutId) {
                    clearTimeout(timeoutId);
                }
                console.log('Auth check completed');
                setAuthChecking(false);
            }
        };

        // Small delay to let everything initialize
        setTimeout(checkAuth, 200);

        // Listen for logout events
        const handleLogout = () => {
            setUser(null);
            setIsAuthenticated(false);
        };

        window.addEventListener('auth:logout', handleLogout);
        return () => window.removeEventListener('auth:logout', handleLogout);
    }, []);

    return {
        user,
        isAuthenticated,
        authChecking,
        login: loginUser,
        signup: signupUser,
        logout: logoutUser,
        getCurrentUser,
        checkAuthentication
    };
}

// Expose globally
window.SUQCD_HOOKS = window.SUQCD_HOOKS || {};
window.SUQCD_HOOKS.useAuth = useAuth;