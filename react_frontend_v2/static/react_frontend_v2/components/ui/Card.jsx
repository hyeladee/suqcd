// Card Component

function Card({ 
    children, 
    className = '', 
    padding = 'p-6',
    shadow = true,
    ...props 
}) {
    const baseClasses = window.SUQCD_STYLES.card;
    const shadowClasses = shadow ? 'shadow-sm dark:shadow-none' : '';
    
    return React.createElement('div', {
        className: `${baseClasses} ${shadowClasses} ${padding} ${className}`,
        ...props
    }, children);
}

// Card Header
function CardHeader({ children, className = '' }) {
    return React.createElement('div', {
        className: `border-b border-gray-200 dark:border-gray-700 pb-4 mb-4 ${className}`
    }, children);
}

// Card Title
function CardTitle({ children, className = '' }) {
    return React.createElement('h2', {
        className: `text-lg font-semibold text-gray-900 dark:text-gray-100 ${className}`
    }, children);
}

// Card Content
function CardContent({ children, className = '' }) {
    return React.createElement('div', { className }, children);
}

// Card Footer
function CardFooter({ children, className = '' }) {
    return React.createElement('div', {
        className: `border-t border-gray-200 dark:border-gray-700 pt-4 mt-4 ${className}`
    }, children);
}

// Gradient Card (for results, status, etc.)
function GradientCard({ 
    children, 
    variant = 'default',
    className = '',
    ...props 
}) {
    const variants = {
        default: 'bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-600 border border-gray-200 dark:border-gray-600',
        success: 'bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border border-green-200 dark:border-green-700',
        error: 'bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border border-red-200 dark:border-red-700',
        warning: 'bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border border-amber-200 dark:border-amber-700',
        info: 'bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700'
    };

    return React.createElement('div', {
        className: `p-3 rounded-xl ${variants[variant]} ${className}`,
        ...props
    }, children);
}

// Empty State Card
function EmptyStateCard({ 
    icon = '📄',
    title = 'No data',
    description = 'No items to display',
    action,
    className = ''
}) {
    return React.createElement(Card, { className: `text-center py-12 ${className}` },
        React.createElement('div', { className: 'w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center' },
            React.createElement('span', { className: 'text-3xl' }, icon)
        ),
        React.createElement('h3', { className: 'text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2' }, title),
        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-6' }, description),
        action
    );
}

// Stats Card
function StatsCard({ 
    title,
    value,
    icon,
    trend,
    trendValue,
    className = ''
}) {
    return React.createElement(Card, { className: `${className}` },
        React.createElement('div', { className: 'flex items-center justify-between' },
            React.createElement('div', null,
                React.createElement('p', { className: 'text-sm font-medium text-gray-600 dark:text-gray-400' }, title),
                React.createElement('p', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' }, value)
            ),
            icon && React.createElement('div', { 
                className: 'w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400' 
            }, icon)
        ),
        trend && React.createElement('div', { className: 'mt-2 flex items-center text-sm' },
            React.createElement('span', { 
                className: trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
            },
                trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→',
                ' ',
                trendValue
            )
        )
    );
}

// Expose globally
window.SUQCD_COMPONENTS = window.SUQCD_COMPONENTS || {};
window.SUQCD_COMPONENTS.Card = Card;
window.SUQCD_COMPONENTS.CardHeader = CardHeader;
window.SUQCD_COMPONENTS.CardTitle = CardTitle;
window.SUQCD_COMPONENTS.CardContent = CardContent;
window.SUQCD_COMPONENTS.CardFooter = CardFooter;
window.SUQCD_COMPONENTS.GradientCard = GradientCard;
window.SUQCD_COMPONENTS.EmptyStateCard = EmptyStateCard;
window.SUQCD_COMPONENTS.StatsCard = StatsCard;