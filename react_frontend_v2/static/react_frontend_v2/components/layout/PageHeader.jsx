// Page Header Component

function PageHeader({ 
    title,
    subtitle,
    icon,
    actions,
    breadcrumbs,
    className = '',
    size = 'normal' // 'compact' | 'normal' | 'large'
}) {
    const sizes = {
        compact: {
            container: 'py-3',
            title: 'text-xl',
            subtitle: 'text-sm'
        },
        normal: {
            container: 'py-4',
            title: 'text-2xl',
            subtitle: 'text-base'
        },
        large: {
            container: 'py-6',
            title: 'text-3xl',
            subtitle: 'text-lg'
        }
    };

    return React.createElement('div', { 
        className: `border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 ${sizes[size].container} ${className}` 
    },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8' },
            // Breadcrumbs
            breadcrumbs && React.createElement('div', { className: 'mb-2' },
                React.createElement(Breadcrumbs, { items: breadcrumbs })
            ),

            // Header content
            React.createElement('div', { className: 'flex items-center justify-between' },
                React.createElement('div', { className: 'flex items-center space-x-3' },
                    // Icon
                    icon && React.createElement('div', { 
                        className: 'w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400' 
                    }, icon),

                    // Title and subtitle
                    React.createElement('div', null,
                        React.createElement('h1', { 
                            className: `font-bold text-gray-900 dark:text-gray-100 ${sizes[size].title}` 
                        }, title),
                        subtitle && React.createElement('p', { 
                            className: `text-gray-600 dark:text-gray-400 ${sizes[size].subtitle}` 
                        }, subtitle)
                    )
                ),

                // Actions
                actions && React.createElement('div', { className: 'flex items-center space-x-2' }, actions)
            )
        )
    );
}

// Back Button Header
function BackButtonHeader({ 
    title,
    subtitle,
    onBack,
    actions,
    className = ''
}) {
    return React.createElement('div', { 
        className: `sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50 z-10 ${className}` 
    },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-3' },
            React.createElement('div', { className: 'flex items-center gap-3' },
                React.createElement(window.SUQCD_COMPONENTS.IconButton, {
                    onClick: onBack,
                    variant: 'ghost',
                    tooltip: 'Go back'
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
                            d: 'M15 19l-7-7 7-7'
                        })
                    )
                ),
                React.createElement('div', { className: 'flex-1' },
                    React.createElement('h1', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100' }, title),
                    subtitle && React.createElement('p', { className: 'text-sm text-gray-500 dark:text-gray-400' }, subtitle)
                ),
                actions && React.createElement('div', { className: 'flex items-center space-x-2' }, actions)
            )
        )
    );
}

// Breadcrumbs Component
function Breadcrumbs({ items = [], className = '' }) {
    if (items.length === 0) return null;

    return React.createElement('nav', { className: `text-sm ${className}` },
        React.createElement('ol', { className: 'flex items-center space-x-2' },
            items.map((item, index) => 
                React.createElement('li', {
                    key: index,
                    className: 'flex items-center'
                },
                    index > 0 && React.createElement('svg', {
                        className: 'w-4 h-4 text-gray-400 mx-2',
                        fill: 'none',
                        stroke: 'currentColor',
                        viewBox: '0 0 24 24'
                    },
                        React.createElement('path', {
                            strokeLinecap: 'round',
                            strokeLinejoin: 'round',
                            strokeWidth: 2,
                            d: 'M9 5l7 7-7 7'
                        })
                    ),
                    item.href && index < items.length - 1 
                        ? React.createElement('a', {
                            href: item.href,
                            className: 'text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors'
                        }, item.label)
                        : React.createElement('span', { 
                            className: index === items.length - 1 
                                ? 'text-gray-900 dark:text-gray-100 font-medium' 
                                : 'text-gray-600 dark:text-gray-400'
                        }, item.label)
                )
            )
        )
    );
}

// Status Header (for showing status information)
function StatusHeader({ 
    status,
    statusColor = 'blue',
    title,
    subtitle,
    actions,
    className = ''
}) {
    const statusColors = {
        blue: 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-700',
        green: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-700',
        yellow: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700',
        red: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-700',
        gray: 'bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700'
    };

    return React.createElement(PageHeader, {
        title,
        subtitle,
        className,
        actions: React.createElement('div', { className: 'flex items-center space-x-3' },
            React.createElement('span', {
                className: `px-3 py-1 rounded-full text-sm font-medium border ${statusColors[statusColor]}`
            }, status),
            actions
        )
    });
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.PageHeader = PageHeader;
window.SUQCD_COMPONENTS.BackButtonHeader = BackButtonHeader;
window.SUQCD_COMPONENTS.Breadcrumbs = Breadcrumbs;
window.SUQCD_COMPONENTS.StatusHeader = StatusHeader;