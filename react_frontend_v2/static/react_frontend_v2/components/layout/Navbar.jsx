// Universal Navbar Component (extracted from base_react.html)

function UniversalNavbar({ user, showNavbar = true }) {
    if (!showNavbar) return null;

    const { theme, toggleTheme } = window.SUQCD_HOOKS.useTheme();
    const displayName = window.SUQCD_FORMAT.getUserDisplayName(user);

    const handleLogout = async () => {
        try {
            await window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.logout, {
                method: 'POST'
            });
            window.location.href = window.SUQCD_ROUTES.LOGIN;
        } catch (error) {
            console.error('Logout error:', error);
            // Force logout anyway
            window.location.href = window.SUQCD_ROUTES.LOGIN;
        }
    };

    // Theme icons
    const getThemeIcon = () => {
        switch(theme) {
            case 'light':
                return React.createElement('svg', { 
                    className: 'w-4 h-4',
                    fill: 'none',
                    stroke: 'currentColor',
                    viewBox: '0 0 24 24'
                },
                    React.createElement('path', {
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round',
                        strokeWidth: 2,
                        d: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z'
                    })
                );
            case 'dark':
                return React.createElement('svg', { 
                    className: 'w-4 h-4',
                    fill: 'none',
                    stroke: 'currentColor',
                    viewBox: '0 0 24 24'
                },
                    React.createElement('path', {
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round',
                        strokeWidth: 2,
                        d: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'
                    })
                );
            case 'system':
                return React.createElement('svg', { 
                    className: 'w-4 h-4',
                    viewBox: '0 0 24 24'
                },
                    React.createElement('circle', {
                        cx: '12',
                        cy: '12',
                        r: '9',
                        fill: 'currentColor'
                    }),
                    React.createElement('path', {
                        d: 'M12 3a9 9 0 0 0 0 18z',
                        fill: 'white'
                    })
                );
            default:
                return null;
        }
    };

    return React.createElement('nav', { 
        className: 'sticky top-0 z-50 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm' 
    },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
            React.createElement('div', { className: 'flex justify-between items-center h-16' },
                // Left side - Logo/Title
                React.createElement('div', { className: 'flex items-center space-x-4' },
                    React.createElement('a', { 
                        href: window.SUQCD_ROUTES.LANDING,
                        className: 'flex items-center space-x-2 text-xl font-bold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors'
                    },
                        React.createElement('div', { 
                            className: 'w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg'
                        }, '7up'),
                        React.createElement('span', null, 'QC')
                    )
                ),

                // Right side - Theme toggle, User info and logout
                React.createElement('div', { className: 'flex items-center space-x-3' },
                    // Theme toggle button (always visible)
                    React.createElement(window.SUQCD_COMPONENTS.IconButton, {
                        onClick: toggleTheme,
                        variant: 'ghost',
                        tooltip: `Current theme: ${theme}. Click to cycle through light/dark/system.`
                    }, getThemeIcon()),

                    // User-specific elements (only show if authenticated)
                    user && React.createElement('div', { className: 'flex items-center space-x-3' },
                        // User greeting
                        React.createElement('div', { className: 'hidden sm:flex items-center space-x-2 text-sm' },
                            React.createElement('div', { className: 'w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-600 dark:to-gray-700 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-300 font-medium border border-gray-200 dark:border-gray-600' },
                                displayName.charAt(0).toUpperCase()
                            ),
                            React.createElement('span', { className: 'text-gray-700 dark:text-gray-300 font-medium' },
                                `Hello, ${displayName}`
                            )
                        ),

                        // Mobile user name
                        React.createElement('div', { className: 'sm:hidden text-sm font-medium text-gray-700 dark:text-gray-300' },
                            displayName
                        ),

                        // Logout button
                        React.createElement(window.SUQCD_COMPONENTS.Button, {
                            onClick: handleLogout,
                            variant: 'outline',
                            size: 'sm'
                        },
                            React.createElement('svg', { 
                                className: 'w-4 h-4 mr-1.5',
                                fill: 'none',
                                stroke: 'currentColor',
                                viewBox: '0 0 24 24'
                            },
                                React.createElement('path', {
                                    strokeLinecap: 'round',
                                    strokeLinejoin: 'round',
                                    strokeWidth: 2,
                                    d: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
                                })
                            ),
                            React.createElement('span', { className: 'hidden sm:inline' }, 'Logout')
                        )
                    )
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.UniversalNavbar = UniversalNavbar;