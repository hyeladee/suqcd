// Pallet Card Component - extracted from shipments.html but kept complex logic separate

function PalletCard({ 
    id, 
    serial, 
    onDelete, 
    onDuplicate, 
    focusOnRender, 
    initialData = {}, 
    onUpdate, 
    masterData = {},
    readOnly = false
}) {
    // State management
    const [flavour, setFlavour] = React.useState(initialData.flavour || "");
    const [grade, setGrade] = React.useState(initialData.grade || "");
    const [expiryDate, setExpiryDate] = React.useState(initialData.expiryDate || "");
    const [batchNumber, setBatchNumber] = React.useState(initialData.batchNumber || "");
    const [productionDate, setProductionDate] = React.useState(initialData.productionDate || "");
    const [line, setLine] = React.useState(initialData.line || "");
    const [productionTime, setProductionTime] = React.useState(initialData.productionTime || "");

    const cardRef = React.useRef(null);

    // Focus on render if needed
    React.useEffect(() => {
        if (focusOnRender) {
            cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, [focusOnRender]);

    // Auto-calculate expiry date when production date or flavour changes
    React.useEffect(() => {
        if (productionDate && flavour && !readOnly) {
            const flavourObj = masterData.flavoursById?.[parseInt(flavour)];
            if (flavourObj) {
                try {
                    const bbDate = window.SUQCD_FORMAT.computeBestBeforeDate(flavourObj, productionDate);
                    setExpiryDate(bbDate);
                } catch (error) {
                    console.error('Error calculating expiry:', error);
                    // Fallback calculation - 6 months
                    const date = new Date(productionDate);
                    date.setMonth(date.getMonth() + 6);
                    setExpiryDate(date.toISOString().split("T")[0]);
                }
            }
        }
    }, [productionDate, flavour, masterData.flavours, readOnly]);

    // Auto-calculate grade based on production data using check-grade API
    React.useEffect(() => {
        if (flavour && productionDate && batchNumber && line && productionTime && !readOnly) {
            const time = productionTime && productionTime.length === 5 ? `${productionTime}:00` : productionTime;
            const params = new URLSearchParams({
                flavour_id: String(parseInt(flavour)),
                batch_number: batchNumber,
                date: productionDate,
                time: time
            });

            window.SUQCD_API.fetchFromAPIWithAuth(`${window.SUQCD_API_ENDPOINTS.checkGrade}?${params.toString()}`, {
                suppressGlobalError: true
            }).then(response => {
                if (response && response.grade) {
                    setGrade(response.grade.id);
                } else {
                    setGrade('');
                }
            }).catch((error) => {
                if (error.status === 404) {
                    setGrade('');
                } else {
                    setGrade('');
                }
            });
        }
    }, [flavour, productionDate, batchNumber, line, productionTime, readOnly]);

    // Update parent component when data changes
    React.useEffect(() => {
        if (onUpdate) {
            onUpdate(id, getCurrentCardData());
        }
    }, [flavour, grade, batchNumber, productionDate, line, productionTime, expiryDate]);

    const handleBatchChange = (e) => {
        if (readOnly) return;
        const formatted = window.SUQCD_VALIDATION.formatBatchNumber(e.target.value);
        setBatchNumber(formatted);
    };

    const getCurrentCardData = () => ({
        flavour,
        grade,
        expiryDate,
        batchNumber,
        productionDate,
        line,
        productionTime
    });

    const handleDuplicate = () => {
        if (onDuplicate) {
            onDuplicate(id, getCurrentCardData());
        }
    };

    // Derived data
    const isComplete = flavour && productionDate && batchNumber && line && productionTime;
    const selectedFlavour = masterData.flavoursById?.[parseInt(flavour)];
    const selectedGrade = masterData.gradesById?.[parseInt(grade)];

    return React.createElement('div', {
        ref: cardRef,
        className: `group relative rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md dark:shadow-none dark:hover:shadow-none transition-all duration-300 w-full border-l-4 ${
            isComplete ? 'border-l-green-500 dark:border-l-green-400' : 'border-l-amber-400 dark:border-l-amber-300'
        }`
    },
        // Header
        React.createElement('div', { className: 'flex items-center justify-between mb-4' },
            React.createElement('h1', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' },
                `${serial.toString().padStart(2, "0")} - ${selectedFlavour ? selectedFlavour.display_name : 'Select Flavour'}`
            ),
            React.createElement('div', { className: 'relative min-w-[120px]' },
                React.createElement(window.SUQCD_COMPONENTS.GradeSelector, {
                    value: grade,
                    onChange: readOnly ? undefined : (e) => setGrade(e.target.value),
                    grades: masterData.grades || [],
                    label: 'Grade',
                    placeholder: 'Select Grade',
                    disabled: readOnly
                })
            )
        ),

        // Form Fields
        React.createElement('div', { className: 'space-y-3' },
            // Flavour and Batch Number Row
            React.createElement('div', { className: 'grid grid-cols-10 gap-3' },
                React.createElement('div', { className: 'relative col-span-6' },
                    React.createElement(window.SUQCD_COMPONENTS.FlavourSelector, {
                        value: flavour,
                        onChange: readOnly ? undefined : (e) => setFlavour(e.target.value),
                        flavours: masterData.flavours || [],
                        disabled: readOnly
                    })
                ),
                React.createElement('div', { className: 'relative col-span-4' },
                    React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                        label: 'Batch',
                        value: batchNumber,
                        onChange: handleBatchChange,
                        placeholder: 'KN01X',
                        disabled: readOnly
                    })
                )
            ),

            // Production Date, Line, and Time Row
            React.createElement('div', { className: 'grid grid-cols-5 gap-3' },
                React.createElement('div', { className: 'relative col-span-2' },
                    React.createElement(window.SUQCD_COMPONENTS.FloatingLabelDateInput, {
                        label: 'Production Date',
                        value: productionDate,
                        onChange: readOnly ? undefined : (e) => setProductionDate(e.target.value),
                        disabled: readOnly
                    })
                ),
                React.createElement('div', { className: 'relative col-span-1' },
                    React.createElement(window.SUQCD_COMPONENTS.LineSelector, {
                        value: line,
                        onChange: readOnly ? undefined : (e) => setLine(e.target.value),
                        lines: masterData.lines || [],
                        required: true,
                        disabled: readOnly
                    })
                ),
                React.createElement('div', { className: 'relative col-span-2' },
                    React.createElement(window.SUQCD_COMPONENTS.FloatingLabelTimeInput, {
                        label: 'Production Time',
                        value: productionTime,
                        onChange: readOnly ? undefined : (e) => setProductionTime(e.target.value),
                        disabled: readOnly
                    })
                )
            ),

            // Expiry Date (read-only)
            React.createElement('div', { className: 'relative' },
                React.createElement(window.SUQCD_COMPONENTS.FloatingLabelDateInput, {
                    label: 'Expiry Date',
                    value: expiryDate,
                    disabled: true
                })
            )
        ),

        // Date Code Information
        React.createElement(window.SUQCD_COMPONENTS.DateCodeCard, {
            batchNumber,
            line,
            productionDate,
            expiryDate,
            productionTime,
            masterData,
            className: 'mt-4'
        }),

        // Action Buttons
        !readOnly && React.createElement('div', { className: 'flex gap-2 mt-4 pt-3 border-t border-gray-200 dark:border-gray-600' },
            onDelete && React.createElement(window.SUQCD_COMPONENTS.Button, {
                variant: 'danger',
                size: 'sm',
                onClick: () => onDelete(id),
                className: 'flex-1'
            }, 'Delete'),
            onDuplicate && React.createElement(window.SUQCD_COMPONENTS.Button, {
                variant: 'secondary',
                size: 'sm',
                onClick: handleDuplicate,
                className: 'flex-1'
            }, 'Duplicate')
        )
    );
}

// Simplified Pallet Display (for view-only)
function PalletDisplay({ 
    pallet, 
    index, 
    masterData = {},
    showDateCode = true,
    className = '' 
}) {
    const flavourName = masterData.flavoursById?.[pallet.flavour || pallet.initialData?.flavour]?.display_name || 'Unknown Flavour';
    const gradeDisplay = masterData.gradesById?.[pallet.grade || pallet.initialData?.grade]?.grade || pallet.grade || pallet.initialData?.grade || '-';

    return React.createElement('div', { 
        className: `border border-gray-200 dark:border-gray-700 rounded-lg p-4 ${className}` 
    },
        React.createElement('div', { className: 'flex items-center justify-between mb-3' },
            React.createElement('h3', { className: 'text-sm font-semibold text-gray-900 dark:text-gray-100' }, 
                `${(index + 1).toString().padStart(2, "0")} - ${flavourName}`
            ),
            React.createElement(window.SUQCD_COMPONENTS.GradeDisplay, {
                grade: { grade: gradeDisplay },
                size: 'sm'
            })
        ),
        showDateCode && React.createElement(window.SUQCD_COMPONENTS.DateCodeCard, {
            batchNumber: pallet.batch_number || pallet.initialData?.batchNumber,
            line: pallet.line || pallet.initialData?.line,
            productionDate: pallet.prod_date || pallet.initialData?.productionDate,
            expiryDate: pallet.bb_date || pallet.initialData?.expiryDate,
            productionTime: (pallet.prod_time || pallet.initialData?.productionTime || '').toString().slice(0,5),
            masterData,
            title: 'Date Code'
        })
    );
}

// Pallet List Component
function PalletList({ 
    pallets = [], 
    masterData = {},
    onEdit,
    onDelete,
    readOnly = false,
    showDateCode = true,
    className = '' 
}) {
    if (pallets.length === 0) {
        return React.createElement(window.SUQCD_COMPONENTS.EmptyStateCard, {
            icon: '📦',
            title: 'No pallets',
            description: 'No pallets in this shipment',
            className
        });
    }

    return React.createElement('div', { 
        className: `grid gap-4 grid-cols-1 lg:grid-cols-2 ${className}` 
    },
        pallets.map((pallet, index) => 
            readOnly 
                ? React.createElement(PalletDisplay, {
                    key: pallet.id || index,
                    pallet,
                    index,
                    masterData,
                    showDateCode
                })
                : React.createElement(PalletCard, {
                    key: pallet.id || index,
                    id: pallet.id || index,
                    serial: index + 1,
                    initialData: pallet.initialData || pallet,
                    masterData,
                    onEdit,
                    onDelete,
                    readOnly
                })
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.PalletCard = PalletCard;
window.SUQCD_COMPONENTS.PalletDisplay = PalletDisplay;
window.SUQCD_COMPONENTS.PalletList = PalletList;