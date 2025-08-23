// Grade Display Component

function GradeDisplay({ 
    grade, 
    size = 'md',
    showName = true,
    className = '' 
}) {
    if (!grade) return null;

    const sizes = {
        sm: 'text-sm px-2 py-1',
        md: 'text-base px-3 py-2',
        lg: 'text-xl px-4 py-3'
    };

    const gradeText = typeof grade === 'object' 
        ? (showName ? `${grade.grade} - ${grade.name}` : grade.grade)
        : grade;

    return React.createElement('span', {
        className: `inline-flex items-center font-bold bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-lg border border-blue-200 dark:border-blue-700 ${sizes[size]} ${className}`
    }, gradeText);
}

// Grade Result Card
function GradeResultCard({ 
    grade, 
    loading = false,
    error = null,
    className = '' 
}) {
    if (loading) {
        return React.createElement(window.SUQCD_COMPONENTS.GradientCard, {
            variant: 'info',
            className
        },
            React.createElement('div', { className: 'flex items-center justify-center py-4' },
                React.createElement(window.SUQCD_COMPONENTS.InlineSpinner, { className: 'mr-2' }),
                React.createElement('span', null, 'Checking grade...')
            )
        );
    }

    if (error) {
        return React.createElement(window.SUQCD_COMPONENTS.GradientCard, {
            variant: 'error',
            className
        },
            React.createElement('h3', { 
                className: 'text-base font-semibold text-red-700 dark:text-red-300 uppercase tracking-wide mb-2 text-center' 
            }, 'Error'),
            React.createElement('div', { 
                className: 'bg-white dark:bg-gray-800 p-3 rounded-lg border text-center' 
            },
                React.createElement('p', { 
                    className: 'text-sm text-red-600 dark:text-red-400' 
                }, error)
            )
        );
    }

    if (grade) {
        return React.createElement(window.SUQCD_COMPONENTS.GradientCard, {
            variant: 'success',
            className
        },
            React.createElement('h3', { 
                className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' 
            }, 'Grade Found'),
            React.createElement('div', { 
                className: 'bg-white dark:bg-gray-800 p-4 rounded-lg border text-center' 
            },
                React.createElement(GradeDisplay, { 
                    grade, 
                    size: 'lg',
                    className: 'bg-transparent text-gray-900 dark:text-gray-100 border-0 p-0'
                })
            )
        );
    }

    // Empty state
    return React.createElement(window.SUQCD_COMPONENTS.GradientCard, {
        variant: 'default',
        className
    },
        React.createElement('h3', { 
            className: 'text-base font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-2 text-center' 
        }, 'Ready to Check'),
        React.createElement('div', { 
            className: 'bg-white dark:bg-gray-800 p-4 rounded-lg border text-center' 
        },
            React.createElement('div', { 
                className: 'w-12 h-12 mx-auto mb-3 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' 
            },
                React.createElement('span', { className: 'text-2xl' }, '🔍')
            ),
            React.createElement('p', { 
                className: 'text-gray-600 dark:text-gray-400 text-sm' 
            }, 'Fill out all fields to check the grade')
        )
    );
}

// Grade Selector with enhanced UI
function GradeSelector({ 
    value,
    onChange,
    grades = [],
    label = 'Grade',
    placeholder = 'Select Grade',
    required = false,
    error,
    showDescription = false,
    className = ''
}) {
    const options = grades.map(grade => ({
        value: grade.id,
        label: showDescription ? `${grade.grade} - ${grade.name}` : grade.grade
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

// Grade Badge List (for showing multiple grades)
function GradeBadgeList({ 
    grades = [], 
    onRemove,
    size = 'sm',
    className = '' 
}) {
    if (grades.length === 0) return null;

    return React.createElement('div', { 
        className: `flex flex-wrap gap-2 ${className}` 
    },
        grades.map((grade, index) => 
            React.createElement('div', {
                key: grade.id || index,
                className: 'relative group'
            },
                React.createElement(GradeDisplay, { 
                    grade, 
                    size,
                    className: onRemove ? 'pr-6' : ''
                }),
                onRemove && React.createElement('button', {
                    onClick: () => onRemove(grade),
                    className: 'absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity'
                }, '×')
            )
        )
    );
}

// Grade Statistics Component
function GradeStats({ 
    grades = [], 
    pallets = [],
    className = '' 
}) {
    const stats = React.useMemo(() => {
        const gradeCount = {};
        pallets.forEach(pallet => {
            const gradeId = pallet.grade;
            gradeCount[gradeId] = (gradeCount[gradeId] || 0) + 1;
        });

        return grades.map(grade => ({
            ...grade,
            count: gradeCount[grade.id] || 0,
            percentage: pallets.length ? ((gradeCount[grade.id] || 0) / pallets.length * 100).toFixed(1) : 0
        })).filter(stat => stat.count > 0);
    }, [grades, pallets]);

    if (stats.length === 0) return null;

    return React.createElement(window.SUQCD_COMPONENTS.Card, { className },
        React.createElement(window.SUQCD_COMPONENTS.CardTitle, null, 'Grade Distribution'),
        React.createElement('div', { className: 'space-y-3 mt-4' },
            stats.map(stat => 
                React.createElement('div', {
                    key: stat.id,
                    className: 'flex items-center justify-between'
                },
                    React.createElement(GradeDisplay, { grade: stat, size: 'sm' }),
                    React.createElement('div', { className: 'text-sm text-gray-600 dark:text-gray-400' },
                        `${stat.count} (${stat.percentage}%)`
                    )
                )
            )
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.GradeDisplay = GradeDisplay;
window.SUQCD_COMPONENTS.GradeResultCard = GradeResultCard;
window.SUQCD_COMPONENTS.GradeSelector = GradeSelector;
window.SUQCD_COMPONENTS.GradeBadgeList = GradeBadgeList;
window.SUQCD_COMPONENTS.GradeStats = GradeStats;