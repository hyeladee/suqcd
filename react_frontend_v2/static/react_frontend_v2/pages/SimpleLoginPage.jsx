// Simple Login Page - for testing

function SimpleLoginPage() {
    const [formData, setFormData] = React.useState({
        username: '',
        password: ''
    });
    const [loading, setLoading] = React.useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        // Simple test without API calls
        setTimeout(() => {
            alert(`Login attempted with: ${formData.username}`);
            setLoading(false);
        }, 1000);
    };

    return React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4' },
        React.createElement('div', { className: 'w-full max-w-md' },
            React.createElement('div', { className: 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-8' },
                React.createElement('div', { className: 'text-center mb-8' },
                    React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3' }, 
                        'Welcome Back'
                    ),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                        'Sign in to access your 7up QC dashboard'
                    )
                ),

                React.createElement('form', { onSubmit: handleSubmit },
                    React.createElement('div', { className: 'space-y-5' },
                        React.createElement('div', { className: 'relative' },
                            React.createElement('input', {
                                type: 'text',
                                name: 'username',
                                value: formData.username,
                                onChange: handleChange,
                                placeholder: 'Username',
                                disabled: loading,
                                required: true,
                                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),

                        React.createElement('div', { className: 'relative' },
                            React.createElement('input', {
                                type: 'password',
                                name: 'password',
                                value: formData.password,
                                onChange: handleChange,
                                placeholder: 'Password',
                                disabled: loading,
                                required: true,
                                className: 'w-full rounded-xl border border-gray-300 dark:border-gray-600 p-3 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                            })
                        ),

                        React.createElement('button', {
                            type: 'submit',
                            disabled: loading,
                            className: 'w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:scale-[1.02] py-4 px-4 rounded-lg text-white font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                        }, loading ? 'Signing in...' : 'Sign In'),

                        React.createElement('div', { className: 'flex items-center justify-between pt-2' },
                            React.createElement('a', {
                                href: '/v2/password-reset/',
                                className: 'text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium'
                            }, 'Forgot password?'),
                            React.createElement('div', { className: 'text-sm text-gray-600 dark:text-gray-400' },
                                'New here? ',
                                React.createElement('a', {
                                    href: '/v2/signup/',
                                    className: 'text-blue-600 dark:text-blue-400 hover:underline font-medium'
                                }, 'Sign up')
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
window.SUQCD_PAGES.SimpleLoginPage = SimpleLoginPage;