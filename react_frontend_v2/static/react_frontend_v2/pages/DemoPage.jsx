// Demo Page Component

function DemoPage() {
    return React.createElement('div', { className: 'min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center' },
        React.createElement('div', { className: 'max-w-4xl mx-auto px-4 py-8 text-center' },
            React.createElement('div', { className: 'w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg mx-auto mb-8' }, 
                '7up'
            ),
            React.createElement('h1', { className: 'text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4' }, 
                'Welcome to 7up QC v2'
            ),
            React.createElement('p', { className: 'text-xl text-gray-600 dark:text-gray-400 mb-8' }, 
                'This is the new modular React frontend. All components are working!'
            ),
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8' },
                // Demo cards
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700' },
                    React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, 'Modular Components'),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Reusable UI components built with React')
                ),
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700' },
                    React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, 'NextJS Style'),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Organized file structure with pages, components, hooks')
                ),
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700' },
                    React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, 'Dark Mode'),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Built-in theme management with system detection')
                )
            ),
            React.createElement('div', { className: 'space-y-4' },
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                    'Try visiting other pages:'
                ),
                React.createElement('div', { className: 'flex flex-wrap justify-center gap-4' },
                    React.createElement('a', { 
                        href: '/v2/',
                        className: 'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
                    }, 'Landing'),
                    React.createElement('a', { 
                        href: '/v2/login/',
                        className: 'px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors'
                    }, 'Login'),
                    React.createElement('a', { 
                        href: '/v2/check-grade/',
                        className: 'px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors'
                    }, 'Check Grade'),
                    React.createElement('a', { 
                        href: '/v2/laboratory/',
                        className: 'px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors'
                    }, 'Laboratory')
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.DemoPage = DemoPage;