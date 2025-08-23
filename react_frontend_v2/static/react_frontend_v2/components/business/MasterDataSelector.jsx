// Master Data Selector Components

// Flavour Selector
function FlavourSelector({ 
    value,
    onChange,
    flavours = [],
    label = 'Flavour',
    placeholder = 'Choose...',
    required = false,
    error,
    className = ''
}) {
    const options = flavours.map(flavour => ({
        value: flavour.id,
        label: flavour.display_name
    }));

    return React.createElement(window.SUQCD_COMPONENTS.FloatingLabelSelect, {
        label,
        value,
        onChange,
        options,
        placeholder,
        required,
        error,
        className
    });
}

// Line Selector
function LineSelector({ 
    value,
    onChange,
    lines = [],
    label = 'Line',
    placeholder = 'Select Line',
    required = false,
    error,
    className = ''
}) {
    const options = lines.map(line => ({
        value: line.id,
        label: line.line
    }));

    return React.createElement(window.SUQCD_COMPONENTS.FloatingLabelSelect, {
        label,
        value,
        onChange,
        options,
        placeholder,
        required,
        error,
        className
    });
}

// State Selector
function StateSelector({ 
    value,
    onChange,
    states = [],
    label = 'State',
    placeholder = 'Select State',
    required = false,
    error,
    className = ''
}) {
    const options = states.map(state => ({
        value: state.id,
        label: state.state
    }));

    return React.createElement(window.SUQCD_COMPONENTS.FloatingLabelSelect, {
        label,
        value,
        onChange,
        options,
        placeholder,
        required,
        error,
        className
    });
}

// Truck Type Selector
function TruckTypeSelector({ 
    value,
    onChange,
    truckTypes = [],
    label = 'Truck Type',
    placeholder = 'Select Type',
    required = false,
    error,
    className = ''
}) {
    const options = truckTypes.map(truckType => ({
        value: truckType.id,
        label: truckType.type
    }));

    return React.createElement(window.SUQCD_COMPONENTS.FloatingLabelSelect, {
        label,
        value,
        onChange,
        options,
        placeholder,
        required,
        error,
        className
    });
}

// Combined Master Data Provider (HOC pattern)
function withMasterData(Component) {
    return function MasterDataWrappedComponent(props) {
        const { masterData, loading, error } = window.SUQCD_HOOKS.useMasterData();

        if (loading) {
            return React.createElement(window.SUQCD_COMPONENTS.LoadingSpinner, {
                message: 'Loading master data...'
            });
        }

        if (error) {
            return React.createElement(window.SUQCD_COMPONENTS.Alert, {
                type: 'error'
            }, 'Failed to load master data. Please refresh the page.');
        }

        return React.createElement(Component, {
            ...props,
            masterData
        });
    };
}

// Master Data Form Fields Group
function MasterDataFields({ 
    values = {},
    onChange,
    masterData = {},
    fields = ['flavour', 'line', 'state', 'truckType', 'grade'],
    layout = 'auto', // 'auto', 'grid-2', 'grid-3', 'vertical'
    className = ''
}) {
    const handleFieldChange = (field) => (e) => {
        onChange({
            ...values,
            [field]: e.target.value
        });
    };

    const layoutClasses = {
        'grid-2': 'grid grid-cols-2 gap-3',
        'grid-3': 'grid grid-cols-3 gap-3',
        'vertical': 'space-y-3',
        'auto': 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'
    };

    const fieldComponents = {
        flavour: React.createElement(FlavourSelector, {
            key: 'flavour',
            value: values.flavour || '',
            onChange: handleFieldChange('flavour'),
            flavours: masterData.flavours || []
        }),
        line: React.createElement(LineSelector, {
            key: 'line',
            value: values.line || '',
            onChange: handleFieldChange('line'),
            lines: masterData.lines || []
        }),
        state: React.createElement(StateSelector, {
            key: 'state',
            value: values.state || '',
            onChange: handleFieldChange('state'),
            states: masterData.states || []
        }),
        truckType: React.createElement(TruckTypeSelector, {
            key: 'truckType',
            value: values.truckType || '',
            onChange: handleFieldChange('truckType'),
            truckTypes: masterData.truckTypes || []
        }),
        grade: React.createElement(window.SUQCD_COMPONENTS.GradeSelector, {
            key: 'grade',
            value: values.grade || '',
            onChange: handleFieldChange('grade'),
            grades: masterData.grades || []
        })
    };

    const selectedFields = fields.filter(field => fieldComponents[field]);

    return React.createElement('div', { 
        className: `${layoutClasses[layout]} ${className}` 
    }, selectedFields.map(field => fieldComponents[field]));
}

// Master Data Search/Filter
function MasterDataFilter({ 
    masterData = {},
    onFilter,
    activeFilters = {},
    showClearAll = true,
    className = ''
}) {
    const [searchTerm, setSearchTerm] = React.useState('');
    const [filters, setFilters] = React.useState(activeFilters);

    const handleFilterChange = (filterType, value) => {
        const newFilters = {
            ...filters,
            [filterType]: value
        };
        setFilters(newFilters);
        onFilter({ ...newFilters, search: searchTerm });
    };

    const handleSearchChange = (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        onFilter({ ...filters, search: term });
    };

    const clearAllFilters = () => {
        setFilters({});
        setSearchTerm('');
        onFilter({ search: '' });
    };

    const activeFilterCount = Object.values(filters).filter(Boolean).length;

    return React.createElement(window.SUQCD_COMPONENTS.Card, { 
        className: `p-4 ${className}` 
    },
        React.createElement('div', { className: 'flex items-center justify-between mb-4' },
            React.createElement('h3', { 
                className: 'text-lg font-medium text-gray-900 dark:text-gray-100' 
            }, 'Filters'),
            showClearAll && activeFilterCount > 0 && React.createElement(window.SUQCD_COMPONENTS.Button, {
                variant: 'outline',
                size: 'sm',
                onClick: clearAllFilters
            }, `Clear All (${activeFilterCount})`)
        ),

        React.createElement('div', { className: 'space-y-3' },
            React.createElement(window.SUQCD_COMPONENTS.SearchInput, {
                value: searchTerm,
                onChange: handleSearchChange,
                placeholder: 'Search...'
            }),

            React.createElement(MasterDataFields, {
                values: filters,
                onChange: setFilters,
                masterData,
                layout: 'grid-2'
            })
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.FlavourSelector = FlavourSelector;
window.SUQCD_COMPONENTS.LineSelector = LineSelector;
window.SUQCD_COMPONENTS.StateSelector = StateSelector;
window.SUQCD_COMPONENTS.TruckTypeSelector = TruckTypeSelector;
window.SUQCD_COMPONENTS.withMasterData = withMasterData;
window.SUQCD_COMPONENTS.MasterDataFields = MasterDataFields;
window.SUQCD_COMPONENTS.MasterDataFilter = MasterDataFilter;