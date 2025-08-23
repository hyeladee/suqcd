// Loading Spinner Component

function LoadingSpinner({ size = 'md', className = '', message = 'Loading...' }) {
    const sizeClasses = {
        sm: 'h-4 w-4',
        md: 'h-8 w-8',
        lg: 'h-12 w-12',
        xl: 'h-16 w-16'
    };

    return React.createElement('div', { className: `flex items-center justify-center ${className}` },
        React.createElement('div', { className: 'text-center' },
            React.createElement('div', { 
                className: `animate-spin rounded-full ${sizeClasses[size]} border-b-2 border-blue-500 mx-auto mb-2` 
            }),
            message && React.createElement('p', { 
                className: 'text-gray-600 dark:text-gray-400 text-sm' 
            }, message)
        )
    );
}

// Full screen loading spinner
function FullScreenLoader({ message = 'Loading...' }) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
        React.createElement(LoadingSpinner, { size: 'lg', message })
    );
}

// Inline loading spinner
function InlineSpinner({ size = 'sm', className = '' }) {
    const sizeClasses = {
        sm: 'h-4 w-4',
        md: 'h-6 w-6'
    };

    return React.createElement('div', { 
        className: `animate-spin rounded-full ${sizeClasses[size]} border-b-2 border-current ${className}` 
    });
}

// Alert Component
function Alert({ children, type = 'info', dismissible = false, onDismiss, className = '' }) {
    const typeClasses = {
        info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
        success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
        warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
        error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
    };
    
    return React.createElement('div', { className: `border rounded-lg p-4 ${typeClasses[type]} ${className}` },
        React.createElement('div', { className: 'flex items-start justify-between' },
            React.createElement('div', { className: 'flex-1' }, children),
            dismissible && React.createElement('button', {
                onClick: onDismiss,
                className: 'ml-2 text-current hover:opacity-70 font-bold text-lg leading-none'
            }, '×')
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.LoadingSpinner = LoadingSpinner;
window.SUQCD_COMPONENTS.FullScreenLoader = FullScreenLoader;
window.SUQCD_COMPONENTS.InlineSpinner = InlineSpinner;
window.SUQCD_COMPONENTS.Alert = Alert;