// Ultra Simple Test Page - no hooks

function SimpleTestPage() {
    return React.createElement('div', { className: 'min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center' },
        React.createElement('div', { className: 'max-w-4xl mx-auto px-4 py-8 text-center' },
            React.createElement('h1', { className: 'text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4' }, 
                'Simple Test Page'
            ),
            React.createElement('p', { className: 'text-xl text-gray-600 dark:text-gray-400 mb-8' }, 
                'This page uses no hooks and should work like the demo page.'
            ),
            React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700' },
                React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, 'Test Successful'),
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'If you can see this, the page is loading correctly!')
            ),
            React.createElement('div', { className: 'mt-8' },
                React.createElement('a', { 
                    href: '/v2/demo/',
                    className: 'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mr-4'
                }, 'Go to Demo'),
                React.createElement('a', { 
                    href: '/v2/',
                    className: 'px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors'
                }, 'Go to Landing')
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.SimpleTestPage = SimpleTestPage;