// Time Input Components

function TimeInput({ 
    value,
    onChange,
    disabled = false,
    error,
    step = 60, // seconds
    className = '',
    ...props 
}) {
    return React.createElement(window.SUQCD_COMPONENTS.Input, {
        type: 'time',
        value,
        onChange,
        disabled,
        error,
        step,
        className,
        ...props
    });
}

// Floating Label Time Input
function FloatingLabelTimeInput({ 
    label,
    value,
    onChange,
    disabled = false,
    required = false,
    error,
    step = 60,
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
        React.createElement(TimeInput, {
            value,
            onChange,
            disabled,
            error,
            step,
            ...props
        }),
        error && React.createElement('p', { 
            className: 'mt-1 text-sm text-red-600 dark:text-red-400' 
        }, error)
    );
}

// Time Range Input
function TimeRangeInput({ 
    startValue,
    endValue,
    onStartChange,
    onEndChange,
    startLabel = 'Start Time',
    endLabel = 'End Time',
    disabled = false,
    error,
    className = ''
}) {
    return React.createElement('div', { className: `grid grid-cols-2 gap-3 ${className}` },
        React.createElement(FloatingLabelTimeInput, {
            label: startLabel,
            value: startValue,
            onChange: onStartChange,
            disabled,
            error: error?.start
        }),
        React.createElement(FloatingLabelTimeInput, {
            label: endLabel,
            value: endValue,
            onChange: onEndChange,
            disabled,
            error: error?.end
        })
    );
}

// Time input with common presets
function TimeInputWithPresets({ 
    value,
    onChange,
    label,
    disabled = false,
    error,
    showPresets = true,
    className = ''
}) {
    const presets = [
        { label: '6:00 AM', value: '06:00' },
        { label: '8:00 AM', value: '08:00' },
        { label: '12:00 PM', value: '12:00' },
        { label: '2:00 PM', value: '14:00' },
        { label: '6:00 PM', value: '18:00' },
        { label: '10:00 PM', value: '22:00' }
    ];

    return React.createElement('div', { className },
        React.createElement(FloatingLabelTimeInput, {
            label,
            value,
            onChange,
            disabled,
            error
        }),
        showPresets && React.createElement('div', { 
            className: 'mt-2 flex gap-2 flex-wrap' 
        },
            presets.map(preset => 
                React.createElement(window.SUQCD_COMPONENTS.Button, {
                    key: preset.value,
                    variant: 'outline',
                    size: 'sm',
                    onClick: () => onChange({ target: { value: preset.value } }),
                    disabled
                }, preset.label)
            )
        )
    );
}

// DateTime Input (date + time)
function DateTimeInput({ 
    dateValue,
    timeValue,
    onDateChange,
    onTimeChange,
    dateLabel = 'Date',
    timeLabel = 'Time',
    disabled = false,
    error,
    className = ''
}) {
    return React.createElement('div', { className: `grid grid-cols-2 gap-3 ${className}` },
        React.createElement(window.SUQCD_COMPONENTS.FloatingLabelDateInput, {
            label: dateLabel,
            value: dateValue,
            onChange: onDateChange,
            disabled,
            error: error?.date
        }),
        React.createElement(FloatingLabelTimeInput, {
            label: timeLabel,
            value: timeValue,
            onChange: onTimeChange,
            disabled,
            error: error?.time
        })
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.TimeInput = TimeInput;
window.SUQCD_COMPONENTS.FloatingLabelTimeInput = FloatingLabelTimeInput;
window.SUQCD_COMPONENTS.TimeRangeInput = TimeRangeInput;
window.SUQCD_COMPONENTS.TimeInputWithPresets = TimeInputWithPresets;
window.SUQCD_COMPONENTS.DateTimeInput = DateTimeInput;