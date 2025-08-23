// Shipments Page Component (Simplified version - complex shipment editor kept separate)

function ShipmentsPage() {
    const { user, authChecking } = window.SUQCD_HOOKS.useAuth();
    const { masterData, loading: masterDataLoading } = window.SUQCD_HOOKS.useMasterData();
    const { showToast } = window.SUQCD_HOOKS.useToast();
    
    const [shipments, setShipments] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [selectedShipment, setSelectedShipment] = React.useState(null);
    const [view, setView] = React.useState('list'); // 'list' | 'view' | 'edit' | 'create'

    // Load shipments
    const loadShipments = async () => {
        try {
            setLoading(true);
            const response = await window.SUQCD_API.fetchFromAPIWithAuth(window.SUQCD_API_ENDPOINTS.shipments);
            const shipmentData = Array.isArray(response) ? response : (response?.results || []);
            setShipments(shipmentData);
        } catch (error) {
            console.error('Failed to load shipments:', error);
            showToast('Failed to load shipments', 'error');
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        if (!authChecking && !masterDataLoading) {
            loadShipments();
        }
    }, [authChecking, masterDataLoading]);

    const handleViewShipment = (shipment) => {
        setSelectedShipment(shipment);
        setView('view');
    };

    const handleEditShipment = (shipment) => {
        setSelectedShipment(shipment);
        setView('edit');
    };

    const handleBackToList = () => {
        setView('list');
        setSelectedShipment(null);
        loadShipments(); // Reload to get updates
    };

    const formatShipmentStatus = (status) => {
        const statusMap = {
            'draft': { label: 'Draft', color: 'gray' },
            'pending': { label: 'Pending', color: 'yellow' },
            'shipped': { label: 'Shipped', color: 'blue' },
            'delivered': { label: 'Delivered', color: 'green' }
        };
        return statusMap[status] || { label: status, color: 'gray' };
    };

    if (authChecking || masterDataLoading) {
        return React.createElement(window.SUQCD_COMPONENTS.FullScreenLoader, {
            message: authChecking ? 'Checking permissions...' : 'Loading data...'
        });
    }

    // View/Edit specific shipment
    if (view !== 'list') {
        return React.createElement(window.SUQCD_COMPONENTS.PageLayout, {
            user,
            maxWidth: 'full',
            padding: 'none'
        },
            React.createElement(window.SUQCD_COMPONENTS.BackButtonHeader, {
                title: view === 'view' ? 'View Shipment' : view === 'edit' ? 'Edit Shipment' : 'Create Shipment',
                subtitle: selectedShipment ? `Shipment #${selectedShipment.id}` : 'New shipment',
                onBack: handleBackToList
            }),
            React.createElement('div', { className: 'p-6' },
                selectedShipment ? React.createElement('div', { className: 'max-w-6xl mx-auto' },
                    // Shipment details
                    React.createElement(window.SUQCD_COMPONENTS.Card, { className: 'mb-6' },
                        React.createElement(window.SUQCD_COMPONENTS.CardTitle, null, 'Shipment Information'),
                        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4 mt-4' },
                            React.createElement('div', null,
                                React.createElement('label', { className: 'block text-sm font-medium text-gray-700 dark:text-gray-300' }, 'Date Shipped'),
                                React.createElement('p', { className: 'mt-1 text-sm text-gray-900 dark:text-gray-100' }, 
                                    selectedShipment.date_shipped ? window.SUQCD_FORMAT.formatDateDDMMMYYYY(selectedShipment.date_shipped) : 'Not shipped'
                                )
                            ),
                            React.createElement('div', null,
                                React.createElement('label', { className: 'block text-sm font-medium text-gray-700 dark:text-gray-300' }, 'State'),
                                React.createElement('p', { className: 'mt-1 text-sm text-gray-900 dark:text-gray-100' }, 
                                    masterData.statesById?.[selectedShipment.state]?.state || 'Unknown'
                                )
                            ),
                            React.createElement('div', null,
                                React.createElement('label', { className: 'block text-sm font-medium text-gray-700 dark:text-gray-300' }, 'Truck Number'),
                                React.createElement('p', { className: 'mt-1 text-sm text-gray-900 dark:text-gray-100' }, 
                                    selectedShipment.truck_number || 'Not specified'
                                )
                            )
                        )
                    ),

                    // Pallets
                    React.createElement(window.SUQCD_COMPONENTS.Card, null,
                        React.createElement(window.SUQCD_COMPONENTS.CardTitle, null, 
                            `Pallets (${selectedShipment.pallets?.length || 0})`
                        ),
                        selectedShipment.pallets && selectedShipment.pallets.length > 0 
                            ? React.createElement(window.SUQCD_COMPONENTS.PalletList, {
                                pallets: selectedShipment.pallets,
                                masterData,
                                readOnly: view === 'view'
                            })
                            : React.createElement(window.SUQCD_COMPONENTS.EmptyStateCard, {
                                icon: '📦',
                                title: 'No pallets',
                                description: 'This shipment has no pallets'
                            })
                    )
                ) : React.createElement('div', { className: 'text-center py-12' },
                    React.createElement('p', null, 'Loading shipment...')
                )
            )
        );
    }

    // Shipments list view
    return React.createElement(window.SUQCD_COMPONENTS.PageLayout, {
        user,
        maxWidth: '7xl'
    },
        // Page Header
        React.createElement(window.SUQCD_COMPONENTS.PageHeader, {
            title: 'Shipments',
            subtitle: 'Manage shipments and pallets',
            actions: React.createElement(window.SUQCD_COMPONENTS.Button, {
                onClick: () => setView('create'),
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
                'New Shipment'
            )
        }),

        // Shipments List
        loading ? React.createElement(window.SUQCD_COMPONENTS.LoadingSpinner, {
            message: 'Loading shipments...',
            className: 'py-12'
        }) : shipments.length === 0 ? React.createElement(window.SUQCD_COMPONENTS.EmptyStateCard, {
            icon: '🚛',
            title: 'No shipments found',
            description: 'No shipments created yet',
            action: React.createElement(window.SUQCD_COMPONENTS.Button, {
                onClick: () => setView('create')
            }, 'Create First Shipment')
        }) : React.createElement('div', { className: 'grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3' },
            shipments.map(shipment => {
                const status = formatShipmentStatus(shipment.status || 'draft');
                return React.createElement(window.SUQCD_COMPONENTS.Card, {
                    key: shipment.id,
                    className: 'hover:shadow-md transition-shadow cursor-pointer',
                    onClick: () => handleViewShipment(shipment)
                },
                    React.createElement('div', { className: 'flex items-center justify-between mb-4' },
                        React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100' },
                            `Shipment #${shipment.id}`
                        ),
                        React.createElement('span', {
                            className: `px-2 py-1 text-xs font-medium rounded-full ${
                                status.color === 'green' ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300' :
                                status.color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300' :
                                status.color === 'yellow' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300' :
                                'bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-300'
                            }`
                        }, status.label)
                    ),
                    React.createElement('div', { className: 'space-y-2 text-sm' },
                        React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'Created:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                window.SUQCD_FORMAT.formatDateDDMMMYYYY(shipment.created_at)
                            )
                        ),
                        shipment.date_shipped && React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'Shipped:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                window.SUQCD_FORMAT.formatDateDDMMMYYYY(shipment.date_shipped)
                            )
                        ),
                        React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'Pallets:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                shipment.pallets?.length || 0
                            )
                        ),
                        shipment.state && React.createElement('div', { className: 'flex justify-between' },
                            React.createElement('span', { className: 'text-gray-600 dark:text-gray-400' }, 'State:'),
                            React.createElement('span', { className: 'font-medium' }, 
                                masterData.statesById?.[shipment.state]?.state || 'Unknown'
                            )
                        )
                    ),
                    React.createElement('div', { className: 'flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600' },
                        React.createElement(window.SUQCD_COMPONENTS.Button, {
                            variant: 'secondary',
                            size: 'sm',
                            onClick: (e) => {
                                e.stopPropagation();
                                handleViewShipment(shipment);
                            },
                            className: 'flex-1'
                        }, 'View'),
                        React.createElement(window.SUQCD_COMPONENTS.Button, {
                            size: 'sm',
                            onClick: (e) => {
                                e.stopPropagation();
                                handleEditShipment(shipment);
                            },
                            className: 'flex-1'
                        }, 'Edit')
                    )
                );
            })
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.ShipmentsPage = ShipmentsPage;