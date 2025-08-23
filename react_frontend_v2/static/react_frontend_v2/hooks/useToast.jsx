// Toast Context and Hook
const ToastContext = React.createContext();

function useToast() {
    const context = React.useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
}

function ToastProvider({ children }) {
    const [toasts, setToasts] = React.useState([]);

    const showToast = (message, type = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3000);
    };

    return React.createElement(ToastContext.Provider, { value: { showToast } },
        children,
        React.createElement('div', { className: 'fixed bottom-4 right-4 z-50 space-y-2' },
            toasts.map(toast => 
                React.createElement('div', {
                    key: toast.id,
                    className: `animate-slide-in px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 text-white ${
                        toast.type === 'success' ? 'bg-green-500' :
                        toast.type === 'error' ? 'bg-red-500' :
                        toast.type === 'warning' ? 'bg-amber-500' :
                        'bg-blue-500'
                    }`
                },
                    React.createElement('span', null, toast.message)
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_HOOKS = window.SUQCD_HOOKS || {};
window.SUQCD_HOOKS.useToast = useToast;
window.SUQCD_HOOKS.ToastProvider = ToastProvider;