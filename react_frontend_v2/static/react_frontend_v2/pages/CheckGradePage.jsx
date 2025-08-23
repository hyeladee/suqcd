// Check Grade Page Component - V2 with exact V1 styling

function CheckGradePage() {
    const { user, authChecking } = window.SUQCD_HOOKS.useAuth();
    const { masterData, loading: masterDataLoading } = window.SUQCD_HOOKS.useMasterData();
    const { showToast } = window.SUQCD_HOOKS.useToast();
    
    // Form state - exact same as V1
    const [flavour, setFlavour] = React.useState('');
    const [batchNumber, setBatchNumber] = React.useState('');
    const [productionDate, setProductionDate] = React.useState('');
    const [productionTime, setProductionTime] = React.useState('');
    
    // Result state
    const [result, setResult] = React.useState(null);
    const [checking, setChecking] = React.useState(false);

    // Auto-check grade when all fields are filled (exact V1 logic)
    React.useEffect(() => {
        if (flavour && batchNumber && productionDate && productionTime && !checking) {
            checkGrade();
        } else if (!flavour || !batchNumber || !productionDate || !productionTime) {
            setResult(null);
        }
    }, [flavour, batchNumber, productionDate, productionTime]);

    const checkGrade = async () => {
        if (!flavour || !batchNumber || !productionDate || !productionTime) {
            setResult(null);
            return;
        }

        setChecking(true);
        try {
            // Exact V1 time formatting
            const time = productionTime && productionTime.length === 5 ? `${productionTime}:00` : productionTime;
            const params = new URLSearchParams({
                flavour_id: String(parseInt(flavour)),
                batch_number: batchNumber.toUpperCase(),
                date: productionDate,
                time: time
            });

            const response = await window.SUQCD_API.fetchFromAPIWithAuth(`${window.SUQCD_API_ENDPOINTS.checkGrade}?${params.toString()}`, {
                suppressGlobalError: true
            });

            if (response && response.grade) {
                setResult({
                    success: true,
                    grade: response.grade,
                    batch_id: response.batch_id
                });
            } else {
                setResult({
                    success: false,
                    message: response?.message || 'No grade data found for the specified production details.'
                });
            }
        } catch (error) {
            console.error('Grade check error:', error);
            setResult({
                success: false,
                message: error.message || 'Failed to check grade. Please try again.'
            });
            showToast && showToast('Failed to check grade', 'error');
        } finally {
            setChecking(false);
        }
    };

    // Exact V1 batch number handling
    const handleBatchChange = (e) => {
        let value = e.target.value.toUpperCase().replace(/O/g, "0");
        if (value.length > 5) value = value.slice(0, 5);
        setBatchNumber(value);
    };

    const clearForm = () => {
        setFlavour('');
        setBatchNumber('');
        setProductionDate('');
        setProductionTime('');
        setResult(null);
    };

    if (authChecking || masterDataLoading) {
        return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                    authChecking ? 'Checking permissions...' : 'Loading data...'
                )
            )
        );
    }

    return React.createElement('div', { className: 'min-h-screen bg-gray-50 dark:bg-gray-900' },
        // Universal Navbar
        React.createElement(window.SUQCD_COMPONENTS.UniversalNavbar, { user, showNavbar: true }),
        
        // Main content - exact V1 layout
        React.createElement('div', { className: 'pt-4' },
            React.createElement('div', { className: 'max-w-2xl mx-auto px-4 py-4' },
                // Header - exact V1 styling
                React.createElement('div', { className: 'text-center mb-6' },
                    React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100' }, 'Check Grade')
                ),

                // Form Card - exact V1 styling
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none mb-6' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Check Grade Details'),
                    
                    React.createElement('div', { className: 'space-y-3' },
                        // Flavour and Batch Number Row - exact V1 grid
                        React.createElement('div', { className: 'grid grid-cols-10 gap-3' },
                            React.createElement('div', { className: 'relative col-span-6' },
                                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Flavour'),
                                React.createElement('select', {
                                    value: flavour,
                                    onChange: (e) => setFlavour(e.target.value),
                                    className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                },
                                    React.createElement('option', { value: '' }, 'Choose...'),
                                    masterData.flavours.map(f => 
                                        React.createElement('option', { key: f.id, value: f.id }, f.display_name)
                                    )
                                )
                            ),
                            React.createElement('div', { className: 'relative col-span-4' },
                                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Batch'),
                                React.createElement('input', {
                                    type: 'text',
                                    value: batchNumber,
                                    onChange: handleBatchChange,
                                    placeholder: 'KN01X',
                                    className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-base bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors font-mono'
                                })
                            )
                        ),

                        // Production Date and Time Row - exact V1 grid
                        React.createElement('div', { className: 'grid grid-cols-2 gap-3' },
                            React.createElement('div', { className: 'relative' },
                                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Production Date'),
                                React.createElement('input', {
                                    type: 'date',
                                    value: productionDate,
                                    onChange: (e) => setProductionDate(e.target.value),
                                    className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                })
                            ),
                            React.createElement('div', { className: 'relative' },
                                React.createElement('label', { className: 'absolute -top-2 left-3 text-xs bg-white dark:bg-gray-800 px-1 text-gray-500' }, 'Production Time'),
                                React.createElement('input', {
                                    type: 'time',
                                    value: productionTime,
                                    onChange: (e) => setProductionTime(e.target.value),
                                    className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                                })
                            )
                        )
                    ),

                    // Clear button - exact V1 styling
                    React.createElement('div', { className: 'flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600' },
                        React.createElement('button', {
                            onClick: clearForm,
                            className: 'flex-1 px-3 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800/50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300 rounded-md transition-colors text-sm font-medium border border-gray-200 dark:border-gray-600'
                        }, 'Clear Form')
                    )
                ),

                // Result Card - exact V1 styling and logic
                React.createElement('div', { className: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm dark:shadow-none' },
                    React.createElement('h2', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4' }, 'Grade Result'),
                    
                    checking ? React.createElement('div', { className: 'flex items-center justify-center py-8' },
                        React.createElement('div', { className: 'flex items-center gap-3 text-blue-600 dark:text-blue-400' },
                            React.createElement('div', { className: 'animate-spin rounded-full h-5 w-5 border-b-2 border-current' }),
                            React.createElement('span', null, 'Checking grade...')
                        )
                    ) : result ? (
                        result.success ? React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
                            React.createElement('h3', { className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Grade Found'),
                            React.createElement('div', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 p-4 rounded-lg border text-center' }, 
                                `${result.grade.grade} - ${result.grade.name}`
                            )
                        ) : React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border border-red-200 dark:border-red-700' },
                            React.createElement('h3', { className: 'text-base font-semibold text-red-700 dark:text-red-300 uppercase tracking-wide mb-2 text-center' }, 'No Grade Found'),
                            React.createElement('p', { className: 'text-sm text-red-600 dark:text-red-400 bg-white dark:bg-gray-800 p-3 rounded-lg border text-center' }, 
                                result.message || 'No grade data found for the specified production details.'
                            )
                        )
                    ) : React.createElement('div', { className: 'mt-4 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600' },
                        React.createElement('h3', { className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' }, 'Ready to Check'),
                        React.createElement('div', { className: 'bg-white dark:bg-gray-800 p-4 rounded-lg border text-center' },
                            React.createElement('div', { className: 'w-12 h-12 mx-auto mb-3 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' },
                                React.createElement('span', { className: 'text-2xl' }, '🔍')
                            ),
                            React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 text-sm' }, 'Fill out all fields above to check the grade')
                        )
                    )
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.CheckGradePage = CheckGradePage;