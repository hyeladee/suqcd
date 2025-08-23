// Date Code Display Component

function DateCodeDisplay({ 
    batchNumber, 
    line, 
    productionDate, 
    expiryDate, 
    productionTime, 
    masterData = {}, 
    className = '' 
}) {
    const expiryFormatted = window.SUQCD_FORMAT.formatDateDDMMYY(expiryDate);
    const productionFormatted = window.SUQCD_FORMAT.formatDateDDMMYY(productionDate);
    const lineDisplay = masterData.linesById?.[line]?.line || line || "??";
    const dateCode = `BB${expiryFormatted || "??"}${batchNumber || "??"}\n${productionFormatted || "??"}${lineDisplay}${productionTime || "??"}`;
    
    return React.createElement('pre', { 
        className: `font-mono text-sm whitespace-pre-line ${className}` 
    }, dateCode);
}

// Date Code Card - wrapped in gradient card
function DateCodeCard({ 
    batchNumber, 
    line, 
    productionDate, 
    expiryDate, 
    productionTime, 
    masterData = {}, 
    title = 'Date Code Information',
    className = '' 
}) {
    return React.createElement(window.SUQCD_COMPONENTS.GradientCard, {
        variant: 'default',
        className
    },
        React.createElement('h3', { 
            className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' 
        }, title),
        React.createElement('div', { 
            className: 'bg-white dark:bg-gray-800 p-3 rounded-lg border text-center' 
        },
            React.createElement(DateCodeDisplay, {
                batchNumber,
                line,
                productionDate,
                expiryDate,
                productionTime,
                masterData,
                className: 'text-gray-900 dark:text-gray-100'
            })
        )
    );
}

// Editable Date Code (for forms)
function EditableDateCode({ 
    batchNumber, 
    line, 
    productionDate, 
    expiryDate, 
    productionTime, 
    onBatchNumberChange,
    onLineChange,
    onProductionDateChange,
    onExpiryDateChange,
    onProductionTimeChange,
    masterData = {},
    showPreview = true,
    className = '' 
}) {
    const handleBatchChange = (e) => {
        const formatted = window.SUQCD_VALIDATION.formatBatchNumber(e.target.value);
        onBatchNumberChange(formatted);
    };

    return React.createElement('div', { className: `space-y-4 ${className}` },
        // Input fields
        React.createElement('div', { className: 'grid grid-cols-10 gap-3' },
            React.createElement('div', { className: 'col-span-4' },
                React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                    label: 'Batch',
                    value: batchNumber,
                    onChange: handleBatchChange,
                    placeholder: 'KN01X'
                })
            ),
            React.createElement('div', { className: 'col-span-3' },
                React.createElement(window.SUQCD_COMPONENTS.FloatingLabelDateInput, {
                    label: 'Production Date',
                    value: productionDate,
                    onChange: onProductionDateChange
                })
            ),
            React.createElement('div', { className: 'col-span-3' },
                React.createElement(window.SUQCD_COMPONENTS.FloatingLabelTimeInput, {
                    label: 'Production Time',
                    value: productionTime,
                    onChange: onProductionTimeChange
                })
            )
        ),
        
        React.createElement('div', { className: 'grid grid-cols-2 gap-3' },
            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelSelect, {
                label: 'Line',
                value: line,
                onChange: onLineChange,
                options: masterData.lines?.map(l => ({ value: l.id, label: l.line })) || [],
                placeholder: 'Select Line'
            }),
            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelDateInput, {
                label: 'Expiry Date',
                value: expiryDate,
                onChange: onExpiryDateChange,
                disabled: true // Usually auto-calculated
            })
        ),

        // Preview
        showPreview && React.createElement(DateCodeCard, {
            batchNumber,
            line,
            productionDate,
            expiryDate,
            productionTime,
            masterData
        })
    );
}

// Date Code Validator
function validateDateCode(data) {
    const errors = {};
    
    if (!data.batchNumber) {
        errors.batchNumber = 'Batch number is required';
    } else if (!window.SUQCD_VALIDATION.validateBatchNumber(data.batchNumber)) {
        errors.batchNumber = 'Invalid batch number format';
    }
    
    if (!data.productionDate) {
        errors.productionDate = 'Production date is required';
    } else if (!window.SUQCD_VALIDATION.validateDate(data.productionDate)) {
        errors.productionDate = 'Invalid production date';
    }
    
    if (!data.productionTime) {
        errors.productionTime = 'Production time is required';
    } else if (!window.SUQCD_VALIDATION.validateTime(data.productionTime)) {
        errors.productionTime = 'Invalid production time';
    }
    
    if (!data.line) {
        errors.line = 'Line is required';
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.DateCodeDisplay = DateCodeDisplay;
window.SUQCD_COMPONENTS.DateCodeCard = DateCodeCard;
window.SUQCD_COMPONENTS.EditableDateCode = EditableDateCode;
window.SUQCD_COMPONENTS.validateDateCode = validateDateCode;