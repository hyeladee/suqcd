// Page Layout Component

function PageLayout({ 
    children,
    user,
    showNavbar = true,
    className = '',
    containerClassName = '',
    maxWidth = '7xl', // 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '6xl' | '7xl' | 'full'
    padding = 'normal' // 'none' | 'tight' | 'normal' | 'loose'
}) {
    const maxWidthClasses = {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        '2xl': 'max-w-2xl',
        '4xl': 'max-w-4xl',
        '6xl': 'max-w-6xl',
        '7xl': 'max-w-7xl',
        full: 'max-w-full'
    };

    const paddingClasses = {
        none: '',
        tight: 'px-2 py-2',
        normal: 'px-4 py-4',
        loose: 'px-6 py-6'
    };

    return React.createElement('div', { className: `min-h-screen bg-gray-50 dark:bg-gray-900 ${className}` },
        // Universal Navbar
        React.createElement(window.SUQCD_COMPONENTS.UniversalNavbar, { user, showNavbar }),
        
        // Main content
        React.createElement('main', { className: 'flex-1' },
            React.createElement('div', { 
                className: `${maxWidthClasses[maxWidth]} mx-auto ${paddingClasses[padding]} ${containerClassName}` 
            }, children)
        )
    );
}

// Centered Layout (for forms, login, etc.)
function CenteredLayout({ 
    children,
    user,
    showNavbar = false,
    title,
    subtitle,
    maxWidth = 'md',
    className = ''
}) {
    return React.createElement(PageLayout, {
        user,
        showNavbar,
        maxWidth: 'full',
        padding: 'none',
        className
    },
        React.createElement('div', { className: 'min-h-screen flex items-center justify-center px-4 py-12' },
            React.createElement('div', { className: `w-full ${maxWidth === 'sm' ? 'max-w-sm' : maxWidth === 'md' ? 'max-w-md' : maxWidth === 'lg' ? 'max-w-lg' : 'max-w-xl'}` },
                title && React.createElement('div', { className: 'text-center mb-8' },
                    React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100' }, title),
                    subtitle && React.createElement('p', { className: 'mt-2 text-gray-600 dark:text-gray-400' }, subtitle)
                ),
                children
            )
        )
    );
}

// Dashboard Layout (with sidebar)
function DashboardLayout({ 
    children,
    user,
    sidebar,
    sidebarWidth = 'w-64',
    showNavbar = true,
    className = ''
}) {
    const [sidebarOpen, setSidebarOpen] = React.useState(false);

    return React.createElement('div', { className: `min-h-screen bg-gray-50 dark:bg-gray-900 ${className}` },
        // Universal Navbar
        React.createElement(window.SUQCD_COMPONENTS.UniversalNavbar, { user, showNavbar }),
        
        React.createElement('div', { className: 'flex' },
            // Sidebar
            sidebar && React.createElement('div', { 
                className: `${sidebarWidth} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden lg:block` 
            }, sidebar),

            // Mobile sidebar overlay
            sidebar && sidebarOpen && React.createElement('div', { 
                className: 'fixed inset-0 z-50 lg:hidden' 
            },
                React.createElement('div', {
                    className: 'fixed inset-0 bg-black bg-opacity-50',
                    onClick: () => setSidebarOpen(false)
                }),
                React.createElement('div', { 
                    className: `fixed inset-y-0 left-0 ${sidebarWidth} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700` 
                }, sidebar)
            ),

            // Main content
            React.createElement('div', { className: 'flex-1' },
                // Mobile sidebar toggle
                sidebar && React.createElement('div', { className: 'lg:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2' },
                    React.createElement(window.SUQCD_COMPONENTS.IconButton, {
                        onClick: () => setSidebarOpen(true),
                        variant: 'ghost'
                    },
                        React.createElement('svg', {
                            className: 'w-5 h-5',
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24'
                        },
                            React.createElement('path', {
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M4 6h16M4 12h16M4 18h16'
                            })
                        )
                    )
                ),
                children
            )
        )
    );
}

// Split Layout (two columns)
function SplitLayout({ 
    children,
    user,
    leftPanel,
    rightPanel,
    leftWidth = 'w-1/3',
    rightWidth = 'w-2/3',
    showNavbar = true,
    className = ''
}) {
    return React.createElement(PageLayout, {
        user,
        showNavbar,
        maxWidth: 'full',
        padding: 'normal',
        className
    },
        React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-3 gap-6' },
            leftPanel && React.createElement('div', { className: `lg:col-span-1 ${leftWidth}` }, leftPanel),
            React.createElement('div', { className: `lg:col-span-2 ${rightWidth}` }, children),
            rightPanel && React.createElement('div', { className: 'lg:col-span-1' }, rightPanel)
        )
    );
}

// Full Screen Layout (for modal-like experiences)
function FullScreenLayout({ 
    children,
    onClose,
    title,
    actions,
    className = ''
}) {
    return React.createElement('div', { 
        className: `fixed inset-0 z-50 bg-white dark:bg-gray-900 flex flex-col ${className}` 
    },
        // Header
        React.createElement('div', { className: 'border-b border-gray-200 dark:border-gray-700 px-6 py-4' },
            React.createElement('div', { className: 'flex items-center justify-between' },
                React.createElement('div', { className: 'flex items-center space-x-3' },
                    onClose && React.createElement(window.SUQCD_COMPONENTS.IconButton, {
                        onClick: onClose,
                        variant: 'ghost',
                        tooltip: 'Close'
                    },
                        React.createElement('svg', {
                            className: 'w-5 h-5',
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24'
                        },
                            React.createElement('path', {
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M6 18L18 6M6 6l12 12'
                            })
                        )
                    ),
                    title && React.createElement('h1', { 
                        className: 'text-xl font-semibold text-gray-900 dark:text-gray-100' 
                    }, title)
                ),
                actions && React.createElement('div', { className: 'flex items-center space-x-2' }, actions)
            )
        ),

        // Content
        React.createElement('div', { className: 'flex-1 overflow-auto' }, children)
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.PageLayout = PageLayout;
window.SUQCD_COMPONENTS.CenteredLayout = CenteredLayout;
window.SUQCD_COMPONENTS.DashboardLayout = DashboardLayout;
window.SUQCD_COMPONENTS.SplitLayout = SplitLayout;
window.SUQCD_COMPONENTS.FullScreenLayout = FullScreenLayout;