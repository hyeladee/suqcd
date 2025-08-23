// Toast Component (using the hook)

function Toast({ message, type = 'info', onClose }) {
    const typeClasses = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-amber-500',
        info: 'bg-blue-500'
    };

    const icons = {
        success: React.createElement('svg', {
            className: 'w-5 h-5',
            fill: 'currentColor',
            viewBox: '0 0 20 20'
        },
            React.createElement('path', {
                fillRule: 'evenodd',
                d: 'M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z',
                clipRule: 'evenodd'
            })
        ),
        error: React.createElement('svg', {
            className: 'w-5 h-5',
            fill: 'currentColor',
            viewBox: '0 0 20 20'
        },
            React.createElement('path', {
                fillRule: 'evenodd',
                d: 'M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z',
                clipRule: 'evenodd'
            })
        ),
        warning: React.createElement('svg', {
            className: 'w-5 h-5',
            fill: 'currentColor',
            viewBox: '0 0 20 20'
        },
            React.createElement('path', {
                fillRule: 'evenodd',
                d: 'M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z',
                clipRule: 'evenodd'
            })
        ),
        info: React.createElement('svg', {
            className: 'w-5 h-5',
            fill: 'currentColor',
            viewBox: '0 0 20 20'
        },
            React.createElement('path', {
                fillRule: 'evenodd',
                d: 'M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z',
                clipRule: 'evenodd'
            })
        )
    };

    return React.createElement('div', {
        className: `animate-slide-in px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 text-white ${typeClasses[type]} max-w-md`
    },
        icons[type],
        React.createElement('span', { className: 'flex-1 text-sm font-medium' }, message),
        onClose && React.createElement('button', {
            onClick: onClose,
            className: 'text-white hover:text-gray-200 transition-colors'
        },
            React.createElement('svg', {
                className: 'w-4 h-4',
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
        )
    );
}

// Toast Container
function ToastContainer({ toasts = [], onRemoveToast }) {
    return React.createElement('div', { 
        className: 'fixed bottom-4 right-4 z-50 space-y-2' 
    },
        toasts.map(toast => 
            React.createElement(Toast, {
                key: toast.id,
                message: toast.message,
                type: toast.type,
                onClose: () => onRemoveToast(toast.id)
            })
        )
    );
}

// Alert Component (similar to toast but inline)
function Alert({ 
    children, 
    type = 'info', 
    dismissible = false, 
    onDismiss,
    className = '' 
}) {
    const typeClasses = {
        success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700 text-green-800 dark:text-green-300',
        error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-800 dark:text-red-300',
        warning: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300',
        info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-300'
    };

    return React.createElement('div', {
        className: `p-4 rounded-lg border ${typeClasses[type]} ${className}`
    },
        React.createElement('div', { className: 'flex items-start' },
            React.createElement('div', { className: 'flex-1' }, children),
            dismissible && React.createElement('button', {
                onClick: onDismiss,
                className: 'ml-3 text-current hover:opacity-70'
            },
                React.createElement('svg', {
                    className: 'w-4 h-4',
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
            )
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.Toast = Toast;
window.SUQCD_COMPONENTS.ToastContainer = ToastContainer;
window.SUQCD_COMPONENTS.Alert = Alert;