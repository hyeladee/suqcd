// Date Input Components

function DateInput({ 
    value,
    onChange,
    disabled = false,
    error,
    min,
    max,
    className = '',
    ...props 
}) {
    return React.createElement(window.SUQCD_COMPONENTS.Input, {
        type: 'date',
        value,
        onChange,
        disabled,
        error,
        min,
        max,
        className,
        ...props
    });
}

// Floating Label Date Input
function FloatingLabelDateInput({ 
    label,
    value,
    onChange,
    disabled = false,
    required = false,
    error,
    min,
    max,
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
        React.createElement(DateInput, {
            value,
            onChange,
            disabled,
            error,
            min,
            max,
            ...props
        }),
        error && React.createElement('p', { 
            className: 'mt-1 text-sm text-red-600 dark:text-red-400' 
        }, error)
    );
}

// Date Range Input
function DateRangeInput({ 
    startValue,
    endValue,
    onStartChange,
    onEndChange,
    startLabel = 'Start Date',
    endLabel = 'End Date',
    disabled = false,
    error,
    className = ''
}) {
    return React.createElement('div', { className: `grid grid-cols-2 gap-3 ${className}` },
        React.createElement(FloatingLabelDateInput, {
            label: startLabel,
            value: startValue,
            onChange: onStartChange,
            disabled,
            error: error?.start,
            max: endValue // End date as max for start date
        }),
        React.createElement(FloatingLabelDateInput, {
            label: endLabel,
            value: endValue,
            onChange: onEndChange,
            disabled,
            error: error?.end,
            min: startValue // Start date as min for end date
        })
    );
}

// Date picker with today, yesterday, last week shortcuts
function DateInputWithShortcuts({ 
    value,
    onChange,
    label,
    disabled = false,
    error,
    showShortcuts = true,
    className = ''
}) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const shortcuts = [
        { label: 'Today', value: today },
        { label: 'Yesterday', value: yesterday },
        { label: 'Last Week', value: lastWeek }
    ];

    return React.createElement('div', { className },
        React.createElement(FloatingLabelDateInput, {
            label,
            value,
            onChange,
            disabled,
            error
        }),
        showShortcuts && React.createElement('div', { 
            className: 'mt-2 flex gap-2 flex-wrap' 
        },
            shortcuts.map(shortcut => 
                React.createElement(window.SUQCD_COMPONENTS.Button, {
                    key: shortcut.label,
                    variant: 'outline',
                    size: 'sm',
                    onClick: () => onChange({ target: { value: shortcut.value } }),
                    disabled
                }, shortcut.label)
            )
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.DateInput = DateInput;
window.SUQCD_COMPONENTS.FloatingLabelDateInput = FloatingLabelDateInput;
window.SUQCD_COMPONENTS.DateRangeInput = DateRangeInput;
window.SUQCD_COMPONENTS.DateInputWithShortcuts = DateInputWithShortcuts;