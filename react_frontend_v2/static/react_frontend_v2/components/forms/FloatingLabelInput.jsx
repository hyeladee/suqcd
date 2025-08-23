// Floating Label Input Component

function FloatingLabelInput({ 
    label,
    type = 'text',
    value,
    onChange,
    placeholder,
    disabled = false,
    required = false,
    error,
    className = '',
    ...props 
}) {
    return React.createElement('div', { className: `relative ${className}` },
        React.createElement('label', { 
            className: window.SUQCD_STYLES.floatingLabel 
        }, 
            label, 
            required && React.createElement('span', { className: 'text-red-500 ml-1' }, '*')
        ),
        React.createElement(window.SUQCD_COMPONENTS.Input, {
            type,
            value,
            onChange,
            placeholder,
            disabled,
            error,
            ...props
        }),
        error && React.createElement('p', { 
            className: 'mt-1 text-sm text-red-600 dark:text-red-400' 
        }, error)
    );
}

// Floating Label Select
function FloatingLabelSelect({ 
    label,
    value,
    onChange,
    options = [],
    placeholder = 'Choose...',
    disabled = false,
    required = false,
    error,
    className = '',
    ...props 
}) {
    return React.createElement('div', { className: `relative ${className}` },
        React.createElement('label', { 
            className: window.SUQCD_STYLES.floatingLabel 
        }, 
            label,
            required && React.createElement('span', { className: 'text-red-500 ml-1' }, '*')
        ),
        React.createElement(window.SUQCD_COMPONENTS.Select, {
            value,
            onChange,
            options,
            placeholder,
            disabled,
            error,
            ...props
        }),
        error && React.createElement('p', { 
            className: 'mt-1 text-sm text-red-600 dark:text-red-400' 
        }, error)
    );
}

// Floating Label Textarea
function FloatingLabelTextarea({ 
    label,
    value,
    onChange,
    placeholder,
    disabled = false,
    required = false,
    error,
    rows = 3,
    className = '',
    ...props 
}) {
    return React.createElement('div', { className: `relative ${className}` },
        React.createElement('label', { 
            className: window.SUQCD_STYLES.floatingLabel 
        }, 
            label,
            required && React.createElement('span', { className: 'text-red-500 ml-1' }, '*')
        ),
        React.createElement(window.SUQCD_COMPONENTS.Textarea, {
            value,
            onChange,
            placeholder,
            disabled,
            error,
            rows,
            ...props
        }),
        error && React.createElement('p', { 
            className: 'mt-1 text-sm text-red-600 dark:text-red-400' 
        }, error)
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.FloatingLabelInput = FloatingLabelInput;
window.SUQCD_COMPONENTS.FloatingLabelSelect = FloatingLabelSelect;
window.SUQCD_COMPONENTS.FloatingLabelTextarea = FloatingLabelTextarea;