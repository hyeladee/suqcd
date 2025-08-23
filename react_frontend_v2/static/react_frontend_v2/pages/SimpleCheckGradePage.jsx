// Simple Check Grade Page - for testing

function SimpleCheckGradePage() {
    const [flavour, setFlavour] = React.useState('');
    const [batchNumber, setBatchNumber] = React.useState('');
    const [productionDate, setProductionDate] = React.useState('');
    const [productionTime, setProductionTime] = React.useState('');
    
    return React.createElement('div', { className: 'min-h-screen bg-gray-50 dark:bg-gray-900 p-4' },
        React.createElement('div', { className: 'max-w-4xl mx-auto' },
            React.createElement('div', { className: 'text-center mb-8' },
                React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4' }, 
                    'Check Grade'
                ),
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                    'Verify production grade data'
                )
            ),

            React.createElement('div', { className: 'grid grid-cols-1 lg:grid-cols-2 gap-8' },
                // Form Section
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6' },
                    React.createElement('h2', { className: 'text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6' }, 
                        'Production Details'
                    ),
                    React.createElement('div', { className: 'space-y-4' },
                        React.createElement('div', null,
                            React.createElement('label', { className: 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2' }, 'Flavour'),
                            React.createElement('select', {
                                value: flavour,
                                onChange: (e) => setFlavour(e.target.value),
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            },
                                React.createElement('option', { value: '' }, 'Select flavour...'),
                                React.createElement('option', { value: '1' }, 'Orange'),
                                React.createElement('option', { value: '2' }, 'Apple'),
                                React.createElement('option', { value: '3' }, 'Cherry')
                            )
                        ),

                        React.createElement('div', null,
                            React.createElement('label', { className: 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2' }, 'Batch Number'),
                            React.createElement('input', {
                                type: 'text',
                                value: batchNumber,
                                onChange: (e) => setBatchNumber(e.target.value.toUpperCase().slice(0, 5)),
                                placeholder: 'Enter batch number',
                                maxLength: 5,
                                className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),

                        React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                            React.createElement('div', null,
                                React.createElement('label', { className: 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2' }, 'Date'),
                                React.createElement('input', {
                                    type: 'date',
                                    value: productionDate,
                                    onChange: (e) => setProductionDate(e.target.value),
                                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                })
                            ),
                            React.createElement('div', null,
                                React.createElement('label', { className: 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2' }, 'Time'),
                                React.createElement('input', {
                                    type: 'time',
                                    value: productionTime,
                                    onChange: (e) => setProductionTime(e.target.value),
                                    className: 'w-full rounded-lg border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                })
                            )
                        )
                    )
                ),

                // Result Section
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6' },
                    React.createElement('h2', { className: 'text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6' }, 
                        'Grade Result'
                    ),
                    React.createElement('div', { className: 'text-center py-12' },
                        React.createElement('p', { className: 'text-gray-500 dark:text-gray-400' }, 
                            'Fill in all fields to check grade'
                        )
                    )
                )
            ),

            React.createElement('div', { className: 'mt-8 text-center' },
                React.createElement('a', {
                    href: '/v2/',
                    className: 'inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors'
                }, 
                    React.createElement('svg', {
                        className: 'w-4 h-4 mr-2',
                        fill: 'none',
                        stroke: 'currentColor',
                        viewBox: '0 0 24 24'
                    },
                        React.createElement('path', {
                            strokeLinecap: 'round',
                            strokeLinejoin: 'round',
                            strokeWidth: 2,
                            d: 'M10 19l-7-7m0 0l7-7m-7 7h18'
                        })
                    ),
                    'Back to Home'
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.SimpleCheckGradePage = SimpleCheckGradePage;