// Signup Page Component

function SignupPage() {
    const { signup } = window.SUQCD_HOOKS.useAuth();
    const { showToast } = window.SUQCD_HOOKS.useToast();
    
    const [formData, setFormData] = React.useState({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        password1: '',
        password2: ''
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
                { type: 'required', message: 'Username is required' },
                { type: 'username', message: 'Invalid username format' }
            ],
            email: [
                { type: 'required', message: 'Email is required' },
                { type: 'email', message: 'Invalid email format' }
            ],
            first_name: [
                { type: 'required', message: 'First name is required' }
            ],
            password1: [
                { type: 'required', message: 'Password is required' },
                { type: 'password', message: 'Password must be at least 8 characters' }
            ],
            password2: [
                { type: 'required', message: 'Please confirm your password' },
                { 
                    type: 'custom', 
                    validator: (value, data) => value === data.password1,
                    message: 'Passwords do not match' 
                }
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
            // Transform data for API
            const userData = {
                username: formData.username,
                email: formData.email,
                first_name: formData.first_name,
                last_name: formData.last_name,
                password: formData.password1
            };

            await signup(userData);
            showToast('Account created successfully!', 'success');
            // Redirect to main page on success
            window.location.href = window.SUQCD_ROUTES.LANDING;
        } catch (err) {
            const errorMessage = err.message || 'Signup failed';
            setErrors({ general: errorMessage });
            showToast(errorMessage, 'error');
        } finally {
            setLoading(false);
        }
    };

    return React.createElement('div', { 
        className: 'min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900' 
    },
        React.createElement('div', { className: 'relative min-h-screen flex items-center justify-center px-4 py-12' },
            // Background decoration
            React.createElement('div', { className: 'absolute inset-0 overflow-hidden pointer-events-none' },
                React.createElement('div', { className: 'absolute -top-40 -left-40 w-80 h-80 bg-green-200/20 dark:bg-green-500/10 rounded-full blur-3xl' }),
                React.createElement('div', { className: 'absolute -bottom-40 -right-40 w-80 h-80 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl' })
            ),

            React.createElement('div', { className: 'relative z-10 w-full max-w-lg mx-auto' },
                React.createElement(window.SUQCD_COMPONENTS.Card, { 
                    className: 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-xl' 
                },
                    React.createElement('div', { className: 'text-center mb-8' },
                        React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3' }, 
                            'Create Account'
                        ),
                        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                            'Join the 7up QC team'
                        )
                    ),

                    // General error
                    errors.general && React.createElement(window.SUQCD_COMPONENTS.Alert, {
                        type: 'error',
                        className: 'mb-6'
                    }, errors.general),

                    React.createElement('form', { onSubmit: handleSubmit },
                        React.createElement('div', { className: 'space-y-5' },
                            // Name fields
                            React.createElement('div', { className: 'grid grid-cols-2 gap-3' },
                                React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                    label: 'First Name',
                                    type: 'text',
                                    name: 'first_name',
                                    value: formData.first_name,
                                    onChange: handleChange,
                                    placeholder: 'John',
                                    disabled: loading,
                                    required: true,
                                    error: errors.first_name,
                                    className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                                }),
                                React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                    label: 'Last Name',
                                    type: 'text',
                                    name: 'last_name',
                                    value: formData.last_name,
                                    onChange: handleChange,
                                    placeholder: 'Doe',
                                    disabled: loading,
                                    error: errors.last_name,
                                    className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                                })
                            ),

                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                label: 'Username',
                                type: 'text',
                                name: 'username',
                                value: formData.username,
                                onChange: handleChange,
                                placeholder: 'johndoe',
                                disabled: loading,
                                required: true,
                                error: errors.username,
                                className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                            }),

                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                label: 'Email',
                                type: 'email',
                                name: 'email',
                                value: formData.email,
                                onChange: handleChange,
                                placeholder: 'john@example.com',
                                disabled: loading,
                                required: true,
                                error: errors.email,
                                className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                            }),

                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                label: 'Password',
                                type: 'password',
                                name: 'password1',
                                value: formData.password1,
                                onChange: handleChange,
                                placeholder: 'At least 8 characters',
                                disabled: loading,
                                required: true,
                                error: errors.password1,
                                className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                            }),

                            React.createElement(window.SUQCD_COMPONENTS.FloatingLabelInput, {
                                label: 'Confirm Password',
                                type: 'password',
                                name: 'password2',
                                value: formData.password2,
                                onChange: handleChange,
                                placeholder: 'Repeat your password',
                                disabled: loading,
                                required: true,
                                error: errors.password2,
                                className: 'bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50'
                            }),

                            React.createElement(window.SUQCD_COMPONENTS.Button, {
                                type: 'submit',
                                disabled: loading,
                                loading: loading,
                                className: 'w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transform hover:scale-[1.02] py-4'
                            }, loading ? 'Creating Account...' : 'Create Account'),

                            React.createElement('div', { className: 'text-center pt-2' },
                                React.createElement('div', { className: 'text-sm text-gray-600 dark:text-gray-400' },
                                    'Already have an account? ',
                                    React.createElement('a', {
                                        href: window.SUQCD_ROUTES.LOGIN,
                                        className: 'text-green-600 dark:text-green-400 hover:underline font-medium'
                                    }, 'Sign in')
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
window.SUQCD_PAGES.SignupPage = SignupPage;