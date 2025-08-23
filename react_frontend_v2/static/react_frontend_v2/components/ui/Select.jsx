// Select Component

function Select({ 
    value,
    onChange,
    options = [],
    placeholder = 'Select...',
    disabled = false,
    error,
    className = '',
    ...props 
}) {
    const baseClasses = window.SUQCD_STYLES.input;
    const errorClasses = error ? 'border-red-300 dark:border-red-600 focus:ring-red-500' : '';
    
    return React.createElement('select', {
        value,
        onChange,
        disabled,
        className: `${baseClasses} ${errorClasses} ${className}`,
        ...props
    },
        placeholder && React.createElement('option', { value: '' }, placeholder),
        options.map(option => {
            if (typeof option === 'string') {
                return React.createElement('option', { key: option, value: option }, option);
            }
            return React.createElement('option', { 
                key: option.value, 
                value: option.value,
                disabled: option.disabled 
            }, option.label);
        })
    );
}

// Multi-select with checkboxes (simplified version)
function MultiSelect({ 
    value = [],
    onChange,
    options = [],
    placeholder = 'Select options...',
    disabled = false,
    className = '',
    maxHeight = '200px'
}) {
    const [isOpen, setIsOpen] = React.useState(false);

    const handleToggleOption = (optionValue) => {
        const newValue = value.includes(optionValue)
            ? value.filter(v => v !== optionValue)
            : [...value, optionValue];
        onChange(newValue);
    };

    const selectedCount = value.length;
    const displayText = selectedCount === 0 
        ? placeholder 
        : `${selectedCount} selected`;

    return React.createElement('div', { className: `relative ${className}` },
        React.createElement('button', {
            type: 'button',
            onClick: () => setIsOpen(!isOpen),
            disabled,
            className: `${window.SUQCD_STYLES.input} text-left flex items-center justify-between`
        },
            React.createElement('span', null, displayText),
            React.createElement('svg', {
                className: `w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`,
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
        ),
        isOpen && React.createElement('div', {
            className: 'absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg',
            style: { maxHeight }
        },
            React.createElement('div', { className: 'overflow-y-auto' },
                options.map(option => {
                    const optionValue = typeof option === 'string' ? option : option.value;
                    const optionLabel = typeof option === 'string' ? option : option.label;
                    const isSelected = value.includes(optionValue);
                    
                    return React.createElement('label', {
                        key: optionValue,
                        className: 'flex items-center px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer'
                    },
                        React.createElement('input', {
                            type: 'checkbox',
                            checked: isSelected,
                            onChange: () => handleToggleOption(optionValue),
                            className: 'mr-2 rounded border-gray-300 dark:border-gray-600'
                        }),
                        React.createElement('span', { 
                            className: 'text-sm text-gray-900 dark:text-gray-100' 
                        }, optionLabel)
                    );
                })
            )
        ),
        // Backdrop to close dropdown
        isOpen && React.createElement('div', {
            className: 'fixed inset-0 z-5',
            onClick: () => setIsOpen(false)
        })
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.Select = Select;
window.SUQCD_COMPONENTS.MultiSelect = MultiSelect;