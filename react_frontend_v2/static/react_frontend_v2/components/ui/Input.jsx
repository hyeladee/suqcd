// Input Component

function Input({ 
    type = 'text',
    value,
    onChange,
    placeholder,
    disabled = false,
    error,
    className = '',
    ...props 
}) {
    const baseClasses = window.SUQCD_STYLES.input;
    const errorClasses = error ? 'border-red-300 dark:border-red-600 focus:ring-red-500' : '';
    
    return React.createElement('input', {
        type,
        value,
        onChange,
        placeholder,
        disabled,
        className: `${baseClasses} ${errorClasses} ${className}`,
        ...props
    });
}

// Textarea Component
function Textarea({ 
    value,
    onChange,
    placeholder,
    disabled = false,
    error,
    rows = 3,
    className = '',
    ...props 
}) {
    const baseClasses = window.SUQCD_STYLES.input;
    const errorClasses = error ? 'border-red-300 dark:border-red-600 focus:ring-red-500' : '';
    
    return React.createElement('textarea', {
        value,
        onChange,
        placeholder,
        disabled,
        rows,
        className: `${baseClasses} ${errorClasses} resize-none ${className}`,
        ...props
    });
}

// Search Input with icon
function SearchInput({ 
    value,
    onChange,
    placeholder = 'Search...',
    disabled = false,
    className = '',
    onClear,
    ...props 
}) {
    return React.createElement('div', { className: `relative ${className}` },
        React.createElement('div', { 
            className: 'absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none' 
        },
            React.createElement('svg', {
                className: 'h-5 w-5 text-gray-400',
                fill: 'none',
                viewBox: '0 0 24 24',
                stroke: 'currentColor'
            },
                React.createElement('path', {
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round',
                    strokeWidth: 2,
                    d: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                })
            )
        ),
        React.createElement(Input, {
            value,
            onChange,
            placeholder,
            disabled,
            className: 'pl-10 pr-10',
            ...props
        }),
        value && onClear && React.createElement('div', { 
            className: 'absolute inset-y-0 right-0 pr-3 flex items-center' 
        },
            React.createElement('button', {
                type: 'button',
                onClick: onClear,
                className: 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            },
                React.createElement('svg', {
                    className: 'h-4 w-4',
                    fill: 'none',
                    viewBox: '0 0 24 24',
                    stroke: 'currentColor'
                },
                    React.createElement('path', {
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round',
                        strokeWidth: 2,
                        d: 'M6 18L18 6M6 6l12 12'
                    })
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.Input = Input;
window.SUQCD_COMPONENTS.Textarea = Textarea;
window.SUQCD_COMPONENTS.SearchInput = SearchInput;