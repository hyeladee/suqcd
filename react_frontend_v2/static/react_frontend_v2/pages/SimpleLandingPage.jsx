// Simple Landing Page Component - for testing

function SimpleLandingPage() {
    const [loading, setLoading] = React.useState(true);
    const [debugInfo, setDebugInfo] = React.useState('');
    
    React.useEffect(() => {
        // Check what's available
        const checks = [];
        checks.push(`SUQCD_API: ${!!window.SUQCD_API}`);
        checks.push(`SUQCD_HOOKS: ${!!window.SUQCD_HOOKS}`);
        checks.push(`SUQCD_COMPONENTS: ${!!window.SUQCD_COMPONENTS}`);
        checks.push(`SUQCD_VALIDATION: ${!!window.SUQCD_VALIDATION}`);
        checks.push(`SUQCD_STYLES: ${!!window.SUQCD_STYLES}`);
        
        if (window.SUQCD_HOOKS) {
            checks.push(`useAuth: ${!!window.SUQCD_HOOKS.useAuth}`);
            checks.push(`useToast: ${!!window.SUQCD_HOOKS.useToast}`);
            checks.push(`useTheme: ${!!window.SUQCD_HOOKS.useTheme}`);
        }
        
        if (window.SUQCD_COMPONENTS) {
            checks.push(`Button: ${!!window.SUQCD_COMPONENTS.Button}`);
            checks.push(`Alert: ${!!window.SUQCD_COMPONENTS.Alert}`);
            checks.push(`FloatingLabelInput: ${!!window.SUQCD_COMPONENTS.FloatingLabelInput}`);
            checks.push(`Input: ${!!window.SUQCD_COMPONENTS.Input}`);
            checks.push(`InlineSpinner: ${!!window.SUQCD_COMPONENTS.InlineSpinner}`);
        }
        
        setDebugInfo(checks.join(', '));
        setTimeout(() => setLoading(false), 1000);
    }, []);
    
    if (loading) {
        return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading...')
            )
        );
    }
    
    return React.createElement('div', { className: 'min-h-screen bg-gray-50 dark:bg-gray-900' },
        React.createElement('div', { className: 'max-w-7xl mx-auto px-4 py-8' },
            React.createElement('div', { className: 'text-center py-12 bg-gradient-to-r from-blue-50 to-green-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl mb-12' },
                React.createElement('div', { className: 'w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg mx-auto mb-6' }, 
                    '7up'
                ),
                React.createElement('h1', { className: 'text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4' }, 
                    'Welcome to 7up QC v2'
                ),
                React.createElement('p', { className: 'text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-4' }, 
                    'Quality control and traceability management system'
                ),
                React.createElement('details', { className: 'text-sm text-gray-500 dark:text-gray-400' },
                    React.createElement('summary', { className: 'cursor-pointer hover:text-gray-700 dark:hover:text-gray-300' }, 'Debug Info'),
                    React.createElement('pre', { className: 'mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs overflow-auto' }, debugInfo)
                )
            ),
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' },
                React.createElement('a', { 
                    href: '/v2/check-grade/',
                    className: 'block bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow'
                },
                    React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, 'Check Grade'),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Verify production grade data')
                ),
                React.createElement('a', { 
                    href: '/v2/laboratory/',
                    className: 'block bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow'
                },
                    React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, 'Laboratory'),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Batch analysis and management')
                ),
                React.createElement('a', { 
                    href: '/v2/shipments/',
                    className: 'block bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow'
                },
                    React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, 'Shipments'),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Manage shipments and pallets')
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.SimpleLandingPage = SimpleLandingPage;