// Login Page Component

function LoginPage() {
    const { login } = window.SUQCD_HOOKS.useAuth();
    const { showToast } = window.SUQCD_HOOKS.useToast();
    
    const [formData, setFormData] = React.useState({
        username: '',
        password: ''
    });
    const [loading, setLoading] = React.useState(false);
    const [errors, setErrors] = React.useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear field error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const validation = window.SUQCD_VALIDATION.validateForm(formData, {
            username: [
                { type: 'required', message: 'Username is required' }
            ],
            password: [
                { type: 'required', message: 'Password is required' }
            ]
        });
        
        setErrors(validation.errors);
        return validation.isValid;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            await login(formData.username, formData.password);
            showToast('Login successful!', 'success');
            // Redirect to main page on success
            window.location.href = window.SUQCD_ROUTES.LANDING;
        } catch (err) {
            const errorMessage = err.message || 'Login failed';
            setErrors({ general: errorMessage });
            showToast(errorMessage, 'error');
        } finally {
            setLoading(false);
        }
    };

    return React.createElement('div', { 
        className: 'min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900' 
    },
        React.createElement('div', { className: 'relative min-h-screen flex items-center justify-center px-4' },
            // Background decoration
            React.createElement('div', { className: 'absolute inset-0 overflow-hidden pointer-events-none' },
                React.createElement('div', { className: 'absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl' }),
                React.createElement('div', { className: 'absolute -bottom-40 -left-40 w-80 h-80 bg-green-200/20 dark:bg-green-500/10 rounded-full blur-3xl' })
            ),

            React.createElement('div', { className: 'relative z-10 w-full max-w-md mx-auto' },
                React.createElement(window.SUQCD_COMPONENTS.Card, { 
                    className: 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-xl' 
                },
                    React.createElement('div', { className: 'text-center mb-8' },
                        React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3' }, 
                            'Welcome Back'
                        ),
                        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                            'Sign in to access your 7up QC dashboard'
                        )
                    ),

                    // General error
                    errors.general && React.createElement(window.SUQCD_COMPONENTS.Alert, {
                        type: 'error',
                        className: 'mb-6'
                    }, errors.general),

                    React.createElement('form', { onSubmit: handleSubmit },
                        React.createElement('div', { className: 'space-y-5' },
                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                label: 'Username',
                                type: 'text',
                                name: 'username',
                                value: formData.username,
                                onChange: handleChange,
                                placeholder: 'Enter your username',
                                disabled: loading,
                                required: true,
                                error: errors.username,
                                className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                            }),

                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                label: 'Password',
                                type: 'password',
                                name: 'password',
                                value: formData.password,
                                onChange: handleChange,
                                placeholder: 'Enter your password',
                                disabled: loading,
                                required: true,
                                error: errors.password,
                                className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                            }),

                            React.createElement(window.SUQCD_COMPONENTS.Button, {
                                type: 'submit',
                                disabled: loading,
                                loading: loading,
                                className: 'w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:scale-[1.02] py-4'
                            }, loading ? 'Signing in...' : 'Sign In'),

                            React.createElement('div', { className: 'flex items-center justify-between pt-2' },
                                React.createElement('a', {
                                    href: window.SUQCD_ROUTES.PASSWORD_RESET,
                                    className: 'text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium'
                                }, 'Forgot password?'),
                                React.createElement('div', { className: 'text-sm text-gray-600 dark:text-gray-400' },
                                    'New here? ',
                                    React.createElement('a', {
                                        href: window.SUQCD_ROUTES.SIGNUP,
                                        className: 'text-blue-600 dark:text-blue-400 hover:underline font-medium'
                                    }, 'Sign up')
                                )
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
window.SUQCD_PAGES.LoginPage = LoginPage;