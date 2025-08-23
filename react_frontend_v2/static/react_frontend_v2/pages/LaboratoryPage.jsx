// Laboratory Page Component

function LaboratoryPage() {
    const { user, authChecking } = window.SUQCD_HOOKS.useAuth();
    const { masterData, loading: masterDataLoading } = window.SUQCD_HOOKS.useMasterData();
    const { showToast } = window.SUQCD_HOOKS.useToast();
    
    const [batches, setBatches] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [creating, setCreating] = React.useState(false);
    const [filters, setFilters] = React.useState({
        search: '',
        grade: '',
        line: '',
        startDate: '',
        endDate: ''
    });

    // New batch form state
    const [showCreateForm, setShowCreateForm] = React.useState(false);
    const [newBatch, setNewBatch] = React.useState({
        flavour: '',
        batch_number: '',
        prod_date: '',
        prod_time: '',
        line: '',
        grade: '',
        bb_date: ''
    });

    // Load batches
    const loadBatches = async () => {
        try {
            setLoading(true);
            const response = await window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.batches);
            const batchData = Array.isArray(response) ? response : (response?.results || []);
            setBatches(batchData);
        } catch (error) {
            console.error('Failed to load batches:', error);
            showToast('Failed to load batches', 'error');
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        if (!authChecking && !masterDataLoading) {
            loadBatches();
        }
    }, [authChecking, masterDataLoading]);

    // Auto-calculate expiry date
    React.useEffect(() => {
        if (newBatch.prod_date && newBatch.flavour && masterData.flavoursById) {
            const flavourObj = masterData.flavoursById[parseInt(newBatch.flavour)];
            if (flavourObj) {
                try {
                    const bbDate = window.SUQCD_FORMAT.computeBestBeforeDate(flavourObj, newBatch.prod_date);
                    setNewBatch(prev => ({ ...prev, bb_date: bbDate }));
                } catch (error) {
                    console.error('Error calculating expiry:', error);
                }
            }
        }
    }, [newBatch.prod_date, newBatch.flavour, masterData.flavoursById]);

    const handleNewBatchChange = (field, value) => {
        setNewBatch(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleBatchNumberChange = (e) => {
        const formatted = window.SUQCD_VALIDATION.formatBatchNumber(e.target.value);
        handleNewBatchChange('batch_number', formatted);
    };

    const createBatch = async () => {
        try {
            setCreating(true);
            const response = await window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.batches, {
                method: 'POST',
                body: JSON.stringify(newBatch)
            });
            
            setBatches(prev => [response, ...prev]);
            setShowCreateForm(false);
            setNewBatch({
                flavour: '',
                batch_number: '',
                prod_date: '',
                prod_time: '',
                line: '',
                grade: '',
                bb_date: ''
            });
            showToast('Batch created successfully', 'success');
        } catch (error) {
            console.error('Failed to create batch:', error);
            showToast('Failed to create batch', 'error');
        } finally {
            setCreating(false);
        }
    };

    const filteredBatches = React.useMemo(() => {
        return batches.filter(batch => {
            if (filters.search) {
                const searchLower = filters.search.toLowerCase();
                const matchesBatch = batch.batch_number?.toLowerCase().includes(searchLower);
                const flavourName = masterData.flavoursById?.[batch.flavour]?.display_name?.toLowerCase();
                const matchesFlavour = flavourName?.includes(searchLower);
                if (!matchesBatch && !matchesFlavour) return false;
            }
            
            if (filters.grade && batch.grade !== parseInt(filters.grade)) return false;
            if (filters.line && batch.line !== parseInt(filters.line)) return false;
            
            if (filters.startDate && batch.prod_date < filters.startDate) return false;
            if (filters.endDate && batch.prod_date > filters.endDate) return false;
            
            return true;
        });
    }, [batches, filters, masterData.flavoursById]);

    if (authChecking || masterDataLoading) {
        return React.createElement(window.SUQCD_COMPONENTS.FullScreenLoader, {
            message: authChecking ? 'Checking permissions...' : 'Loading data...'
        });
    }

    return React.createElement(window.SUQCD_COMPONENTS.PageLayout, {
        user,
        maxWidth: '7xl'
    },
        // Page Header
        React.createElement(window.SUQCD_COMPONENTS.PageHeader, {
            title: 'Laboratory',
            subtitle: 'Batch management and analysis',
            actions: React.createElement(window.SUQCD_COMPONENTS.Button, {
                onClick: () => setShowCreateForm(true),
                className: 'gap-2'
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
                        d: 'M12 4v16m8-8H4'
                    })
                ),
                'New Batch'
            )
        }),

        // Filters
        React.createElement(window.SUQCD_COMPONENTS.Card, {
            className: 'mb-6'
        },
            React.createElement(window.SUQCD_COMPONENTS.CardTitle, null, 'Filters'),
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mt-4' },
                React.createElement(window.SUQCD_COMPONENTS.SearchInput, {
                    value: filters.search,
                    onChange: (e) => setFilters(prev => ({ ...prev, search: e.target.value })),
                    placeholder: 'Search batches...',
                    onClear: () => setFilters(prev => ({ ...prev, search: '' }))
                }),
                React.createElement(window.SUQCD_COMPONENTS.GradeSelector, {
                    value: filters.grade,
                    onChange: (e) => setFilters(prev => ({ ...prev, grade: e.target.value })),
                    grades: masterData.grades || [],
                    placeholder: 'All Grades'
                }),
                React.createElement(window.SUQCD_COMPONENTS.LineSelector, {
                    value: filters.line,
                    onChange: (e) => setFilters(prev => ({ ...prev, line: e.target.value })),
                    lines: masterData.lines || [],
                    placeholder: 'All Lines'
                }),
                React.createElement(window.SUQCD_COMPONENTS.DateInput, {
                    value: filters.startDate,
                    onChange: (e) => setFilters(prev => ({ ...prev, startDate: e.target.value })),
                    placeholder: 'Start Date'
                }),
                React.createElement(window.SUQCD_COMPONENTS.DateInput, {
                    value: filters.endDate,
                    onChange: (e) => setFilters(prev => ({ ...prev, endDate: e.target.value })),
                    placeholder: 'End Date'
                })
            )
        ),

        // Create Batch Modal
        showCreateForm && React.createElement(window.SUQCD_COMPONENTS.FullScreenLayout, {
            title: 'Create New Batch',
            onClose: () => setShowCreateForm(false),
            actions: React.createElement('div', { className: 'flex gap-2' },
                React.createElement(window.SUQCD_COMPONENTS.Button, {
                    variant: 'secondary',
                    onClick: () => setShowCreateForm(false)
                }, 'Cancel'),
                React.createElement(window.SUQCD_COMPONENTS.Button, {
                    onClick: createBatch,
                    loading: creating,
                    disabled: !newBatch.flavour || !newBatch.batch_number || !newBatch.prod_date
                }, 'Create Batch')
            )
        },
            React.createElement('div', { className: 'max-w-2xl mx-auto p-6' },
                React.createElement(window.SUQCD_COMPONENTS.FormSection, {
                    title: 'Batch Information'
                },
                    React.createElement('div', { className: 'space-y-4' },
                        React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                            React.createElement(window.SUQCD_COMPONENTS.FlavourSelector, {
                                value: newBatch.flavour,
                                onChange: (e) => handleNewBatchChange('flavour', e.target.value),
                                flavours: masterData.flavours || [],
                                required: true
                            }),
                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                label: 'Batch Number',
                                value: newBatch.batch_number,
                                onChange: handleBatchNumberChange,
                                required: true
                            })
                        ),
                        React.createElement('div', { className: 'grid grid-cols-3 gap-4' },
                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelDateInput, {
                                label: 'Production Date',
                                value: newBatch.prod_date,
                                onChange: (e) => handleNewBatchChange('prod_date', e.target.value),
                                required: true
                            }),
                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelTimeInput, {
                                label: 'Production Time',
                                value: newBatch.prod_time,
                                onChange: (e) => handleNewBatchChange('prod_time', e.target.value)
                            }),
                            React.createElement(window.SUQCD_COMPONENTS.LineSelector, {
                                value: newBatch.line,
                                onChange: (e) => handleNewBatchChange('line', e.target.value),
                                lines: masterData.lines || []
                            })
                        ),
                        React.createElement('div', { className: 'grid grid-cols-2 gap-4' },
                            React.createElement(window.SUQCD_COMPONENTS.GradeSelector, {
                                value: newBatch.grade,
                                onChange: (e) => handleNewBatchChange('grade', e.target.value),
                                grades: masterData.grades || []
                            }),
                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelDateInput, {
                                label: 'Expiry Date',
                                value: newBatch.bb_date,
                                onChange: (e) => handleNewBatchChange('bb_date', e.target.value),
                                disabled: true
                            })
                        )
                    )
                )
            )
        ),

        // Batches List
        loading ? React.createElement(window.SUQCD_COMPONENTS.LoadingSpinner, {
            message: 'Loading batches...',
            className: 'py-12'
        }) : filteredBatches.length === 0 ? React.createElement(window.SUQCD_COMPONENTS.EmptyStateCard, {
            icon: '🧪',
            title: 'No batches found',
            description: batches.length === 0 ? 'No batches created yet' : 'No batches match your filters',
            action: batches.length === 0 ? React.createElement(window.SUQCD_COMPONENTS.Button, {
                onClick: () => setShowCreateForm(true)
            }, 'Create First Batch') : React.createElement(window.SUQCD_COMPONENTS.Button, {
                variant: 'secondary',
                onClick: () => setFilters({ search: '', grade: '', line: '', startDate: '', endDate: '' })
            }, 'Clear Filters')
        }) : React.createElement('div', { className: 'grid gap-4 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3' },
            filteredBatches.map(batch => 
                React.createElement(window.SUQCD_COMPONENTS.Card, {
                    key: batch.id,
                    className: 'hover:shadow-md transition-shadow'
                },
                    React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                        React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100' },
                            batch.batch_number
                        ),
                        batch.grade && React.createElement(window.SUQCD_COMPONENTS.GradeDisplay, {
                            grade: masterData.gradesById?.[batch.grade],
                            size: 'sm'
                        })
                    ),
                    React.createElement('div', { className: 'space-y-2 text-sm' },
                        React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'Flavour:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                masterData.flavoursById?.[batch.flavour]?.display_name || 'Unknown'
                            )
                        ),
                        React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'Production:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                window.SUQCD_FORMAT.formatDateDDMMMYYYY(batch.prod_date)
                            )
                        ),
                        batch.bb_date && React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'Expiry:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                window.SUQCD_FORMAT.formatDateDDMMMYYYY(batch.bb_date)
                            )
                        ),
                        batch.line && React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'Line:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                masterData.linesById?.[batch.line]?.line || batch.line
                            )
                        )
                    )
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.LaboratoryPage = LaboratoryPage;