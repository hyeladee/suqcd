// Button Component

function Button({ 
    children, 
    variant = 'primary', 
    size = 'md', 
    disabled = false, 
    loading = false,
    className = '', 
    onClick,
    type = 'button',
    ...props 
}) {
    const baseClasses = 'inline-flex items-center justify-center rounded-lg transition-colors font-medium border focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    const variants = {
        primary: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white border-blue-600 dark:border-blue-700 focus:ring-blue-500',
        secondary: 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 focus:ring-gray-500',
        danger: 'bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-800/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700 focus:ring-red-500',
        success: 'bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white border-green-600 dark:border-green-700 focus:ring-green-500',
        outline: 'bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 focus:ring-gray-500'
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base'
    };

    const disabledClasses = disabled || loading ? 'opacity-50 cursor-not-allowed pointer-events-none' : '';

    return React.createElement('button', {
        type,
        className: `${baseClasses} ${variants[variant]} ${sizes[size]} ${disabledClasses} ${className}`,
        onClick: disabled || loading ? undefined : onClick,
        disabled: disabled || loading,
        ...props
    },
        loading && React.createElement(window.SUQCD_COMPONENTS.InlineSpinner, { 
            size: size === 'lg' ? 'md' : 'sm', 
            className: 'mr-2' 
        }),
        children
    );
}

// Icon Button
function IconButton({ 
    children, 
    variant = 'secondary', 
    size = 'md',
    disabled = false,
    loading = false,
    className = '',
    tooltip,
    onClick,
    ...props 
}) {
    const baseClasses = 'inline-flex items-center justify-center rounded-lg transition-colors border focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    const variants = {
        primary: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white border-blue-600 dark:border-blue-700 focus:ring-blue-500',
        secondary: 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 focus:ring-gray-500',
        ghost: 'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 border-transparent focus:ring-gray-500'
    };

    const sizes = {
        sm: 'w-8 h-8 text-sm',
        md: 'w-9 h-9 text-base',
        lg: 'w-10 h-10 text-lg'
    };

    const disabledClasses = disabled || loading ? 'opacity-50 cursor-not-allowed pointer-events-none' : '';

    return React.createElement('button', {
        className: `${baseClasses} ${variants[variant]} ${sizes[size]} ${disabledClasses} ${className}`,
        onClick: disabled || loading ? undefined : onClick,
        disabled: disabled || loading,
        title: tooltip,
        ...props
    },
        loading ? React.createElement(window.SUQCD_COMPONENTS.InlineSpinner, { 
            size: 'sm'
        }) : children
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.Button = Button;
window.SUQCD_COMPONENTS.IconButton = IconButton;