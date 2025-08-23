// Test Page to debug component loading

function TestPage() {
    const [status, setStatus] = React.useState('Initializing...');
    
    React.useEffect(() => {
        try {
            setStatus('Checking components...');
            
            // Check if hooks are available (but don't call them)
            if (window.SUQCD_HOOKS && window.SUQCD_HOOKS.useAuth) {
                setStatus('Auth hook available');
            } else {
                setStatus('Auth hook not available');
            }
        } catch (error) {
            setStatus(`Error: ${error.message}`);
        }
    }, []);
    
    return React.createElement('div', { className: 'min-h-screen bg-gray-50 dark:bg-gray-900 p-8' },
        React.createElement('div', { className: 'max-w-4xl mx-auto' },
            React.createElement('h1', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4' }, 
                'Test Page'
            ),
            React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-4' }, status),
            
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700' },
                    React.createElement('h3', { className: 'font-semibold mb-2' }, 'Available Globals'),
                    React.createElement('ul', { className: 'text-sm space-y-1' },
                        React.createElement('li', null, `SUQCD_API: ${!!window.SUQCD_API}`),
                        React.createElement('li', null, `SUQCD_HOOKS: ${!!window.SUQCD_HOOKS}`),
                        React.createElement('li', null, `SUQCD_COMPONENTS: ${!!window.SUQCD_COMPONENTS}`),
                        React.createElement('li', null, `SUQCD_PAGES: ${!!window.SUQCD_PAGES}`)
                    )
                ),
                
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700' },
                    React.createElement('h3', { className: 'font-semibold mb-2' }, 'Test Simple Button'),
                    window.SUQCD_COMPONENTS && window.SUQCD_COMPONENTS.Button ? 
                        React.createElement(window.SUQCD_COMPONENTS.Button, {
                            onClick: () => alert('Button works!')
                        }, 'Test Button') :
                        React.createElement('p', { className: 'text-red-500' }, 'Button component not available')
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.TestPage = TestPage;