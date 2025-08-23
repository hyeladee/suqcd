// Form Field Component - wrapper for consistent form styling

function FormField({ 
    children,
    label,
    error,
    required = false,
    hint,
    className = '',
    layout = 'vertical' // 'vertical' | 'horizontal'
}) {
    if (layout === 'horizontal') {
        return React.createElement('div', { 
            className: `grid grid-cols-3 gap-4 items-start ${className}` 
        },
            React.createElement('div', { className: 'col-span-1' },
                label && React.createElement('label', { 
                    className: 'block text-sm font-medium text-gray-700 dark:text-gray-300' 
                }, 
                    label,
                    required && React.createElement('span', { className: 'text-red-500 ml-1' }, '*')
                ),
                hint && React.createElement('p', { 
                    className: 'mt-1 text-sm text-gray-500 dark:text-gray-400' 
                }, hint)
            ),
            React.createElement('div', { className: 'col-span-2' },
                children,
                error && React.createElement('p', { 
                    className: 'mt-1 text-sm text-red-600 dark:text-red-400' 
                }, error)
            )
        );
    }

    return React.createElement('div', { className },
        label && React.createElement('label', { 
            className: 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2' 
        }, 
            label,
            required && React.createElement('span', { className: 'text-red-500 ml-1' }, '*')
        ),
        children,
        hint && React.createElement('p', { 
            className: 'mt-1 text-sm text-gray-500 dark:text-gray-400' 
        }, hint),
        error && React.createElement('p', { 
            className: 'mt-1 text-sm text-red-600 dark:text-red-400' 
        }, error)
    );
}

// Form Group - groups multiple related fields
function FormGroup({ 
    children,
    title,
    description,
    className = '' 
}) {
    return React.createElement('div', { className },
        title && React.createElement('div', { className: 'mb-4' },
            React.createElement('h3', { 
                className: 'text-lg font-medium text-gray-900 dark:text-gray-100' 
            }, title),
            description && React.createElement('p', { 
                className: 'mt-1 text-sm text-gray-600 dark:text-gray-400' 
            }, description)
        ),
        React.createElement('div', { className: 'space-y-4' }, children)
    );
}

// Form Section - larger groupings with borders
function FormSection({ 
    children,
    title,
    description,
    className = '',
    collapsible = false,
    defaultOpen = true
}) {
    const [isOpen, setIsOpen] = React.useState(defaultOpen);

    return React.createElement(window.SUQCD_COMPONENTS.Card, { className },
        title && React.createElement(window.SUQCD_COMPONENTS.CardHeader, null,
            React.createElement('div', { 
                className: collapsible ? 'flex items-center justify-between cursor-pointer' : undefined,
                onClick: collapsible ? () => setIsOpen(!isOpen) : undefined
            },
                React.createElement('div', null,
                    React.createElement(window.SUQCD_COMPONENTS.CardTitle, null, title),
                    description && React.createElement('p', { 
                        className: 'mt-1 text-sm text-gray-600 dark:text-gray-400' 
                    }, description)
                ),
                collapsible && React.createElement('svg', {
                    className: `w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`,
                    fill: 'none',
                    stroke: 'currentColor',
                    viewBox: '0 0 24 24'
                },
                    React.createElement('path', {
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round',
                        strokeWidth: 2,
                        d: 'M19 9l-7 7-7-7'
                    })
                )
            )
        ),
        (!collapsible || isOpen) && React.createElement(window.SUQCD_COMPONENTS.CardContent, null,
            React.createElement('div', { className: 'space-y-4' }, children)
        )
    );
}

// Form Actions - standardized button layout
function FormActions({ 
    children,
    className = '',
    align = 'right', // 'left' | 'center' | 'right' | 'spread'
    orientation = 'horizontal' // 'horizontal' | 'vertical'
}) {
    const alignClasses = {
        left: 'justify-start',
        center: 'justify-center',
        right: 'justify-end',
        spread: 'justify-between'
    };

    const directionClasses = orientation === 'vertical' ? 'flex-col space-y-2' : 'flex-row space-x-2';

    return React.createElement('div', { 
        className: `flex ${directionClasses} ${alignClasses[align]} ${className}` 
    }, children);
}

// Form validation summary
function FormValidationSummary({ errors = {}, className = '' }) {
    const errorCount = Object.keys(errors).length;
    
    if (errorCount === 0) return null;

    return React.createElement(window.SUQCD_COMPONENTS.Alert, {
        type: 'error',
        className
    },
        React.createElement('h4', { className: 'font-medium mb-2' }, 
            `Please fix ${errorCount} ${errorCount === 1 ? 'error' : 'errors'}:`
        ),
        React.createElement('ul', { className: 'list-disc list-inside space-y-1 text-sm' },
            Object.entries(errors).map(([field, error]) =>
                React.createElement('li', { key: field }, `${field}: ${error}`)
            )
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.FormField = FormField;
window.SUQCD_COMPONENTS.FormGroup = FormGroup;
window.SUQCD_COMPONENTS.FormSection = FormSection;
window.SUQCD_COMPONENTS.FormActions = FormActions;
window.SUQCD_COMPONENTS.FormValidationSummary = FormValidationSummary;