// Landing Page Component - V2 with exact V1 styling

function LandingPage() {
    const { user, authChecking, isAuthenticated } = window.SUQCD_HOOKS.useAuth();
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        // Check for error in URL params - exact V1 logic
        const urlParams = new URLSearchParams(window.location.search);
        const errorCode = urlParams.get('error');
        if (errorCode === '403') {
            setError('Access denied. You don\'t have permission to access that page.');
        }
    }, []);

    // Check user permissions - exact V1 logic
    const isManager = user?.is_manager || false;
    const isLaboratory = user?.is_laboratory || false;
    const isTraceability = user?.is_traceability || false;

    // Navigation buttons data - exact V1 structure
    const navigationButtons = [
        {
            title: 'Dashboard',
            href: '/admin-dashboard/',
            available: isManager
        },
        {
            title: 'Traceability',
            href: window.SUQCD_ROUTES.SHIPMENTS,
            available: isManager || isTraceability
        },
        {
            title: 'Lab Analysis',
            href: window.SUQCD_ROUTES.LABORATORY,
            available: isManager || isLaboratory
        },
        {
            title: 'Trace Batch',
            href: '/search-batch/',
            available: isManager
        },
        {
            title: 'Check Grade',
            href: window.SUQCD_ROUTES.CHECK_GRADE,
            available: true
        }
    ];

    const availableButtons = navigationButtons.filter(button => button.available);

    if (authChecking) {
        return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading...')
            )
        );
    }

    return React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900' },
        // Universal Navbar - exact V1 styling
        React.createElement(window.SUQCD_COMPONENTS.UniversalNavbar, { user, showNavbar: true }),
        
        React.createElement('div', { className: 'relative flex items-center justify-center px-4 pt-2 min-h-[calc(100vh-5rem)]' },
            // Background decoration - exact V1 styling
            React.createElement('div', { className: 'absolute inset-0 overflow-hidden pointer-events-none' },
                React.createElement('div', { className: 'absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl' }),
                React.createElement('div', { className: 'absolute -bottom-40 -left-40 w-80 h-80 bg-green-200/20 dark:bg-green-500/10 rounded-full blur-3xl' })
            ),

            React.createElement('div', { className: 'relative z-10 w-full max-w-md mx-auto' },
                // Time-conscious greeting for authenticated users or title/subtitle for unauthenticated - exact V1 logic
                user ? React.createElement('div', { className: 'text-center mb-6' },
                    React.createElement('div', { className: 'bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border border-gray-200/50 dark:border-gray-700/50' },
                        React.createElement('p', { className: 'text-sm text-gray-700 dark:text-gray-300 font-medium' },
                            (() => {
                                const hour = new Date().getHours();
                                const name = window.SUQCD_FORMAT.getUserDisplayName(user);
                                let greeting;
                                if (hour < 12) greeting = 'Good morning';
                                else if (hour < 17) greeting = 'Good afternoon';
                                else greeting = 'Good evening';
                                return `${greeting}, ${name}!`;
                            })()
                        )
                    )
                ) : React.createElement('div', { className: 'text-center mb-6' },
                    React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3' }, 
                        'Welcome to 7up QC'
                    ),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 leading-relaxed' }, 
                        'Track shipments quality and hourly lab analysis with our comprehensive quality control system.'
                    )
                ),

                // Error message - exact V1 styling
                error && React.createElement('div', { 
                    className: 'mb-6 p-4 bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-xl text-red-700 dark:text-red-300 text-sm text-center shadow-lg' 
                }, error),

                // Main card - exact V1 styling
                React.createElement('div', { className: 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-8' },
                    
                    user ? (
                        React.createElement('div', { className: 'space-y-3' },
                            availableButtons.map(button =>
                                React.createElement('a', {
                                    key: button.title,
                                    href: button.href,
                                    className: 'block w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 dark:from-blue-700 dark:to-blue-800 dark:hover:from-blue-600 dark:hover:to-blue-700 text-white px-6 py-4 rounded-xl text-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] border-0'
                                },
                                    button.title
                                )
                            )
                        )
                    ) : (
                        React.createElement('div', { className: 'space-y-4' },
                            React.createElement('a', {
                                href: window.SUQCD_ROUTES.LOGIN,
                                className: 'block w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] text-center'
                            }, 'Sign In to Your Account'),
                            React.createElement('a', {
                                href: window.SUQCD_ROUTES.SIGNUP,
                                className: 'block w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 py-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] text-center'
                            }, 'Create New Account')
                        )
                    )
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.LandingPage = LandingPage;