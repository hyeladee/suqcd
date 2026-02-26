// @ts-nocheck
'use client';

import React from 'react';
import { createRoot } from 'react-dom/client';

const ReactDOM = { createRoot };

// Login Component
function LoginPage() {
  const [formData, setFormData] = React.useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!formData.username || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await window.SUQCD_AUTH.login(formData.username, formData.password);
      // Redirect to main page on success
      window.location.href = '/';
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return React.createElement(
    'div',
    { className: 'min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900' },
    React.createElement(
      'div',
      { className: 'relative min-h-screen flex items-center justify-center px-4' },
      // Background decoration
      React.createElement(
        'div',
        { className: 'absolute inset-0 overflow-hidden pointer-events-none' },
        React.createElement('div', {
          className: 'absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl'
        }),
        React.createElement('div', {
          className: 'absolute -bottom-40 -left-40 w-80 h-80 bg-green-200/20 dark:bg-green-500/10 rounded-full blur-3xl'
        })
      ),

      React.createElement(
        'div',
        { className: 'relative z-10 w-full max-w-md mx-auto' },
        React.createElement(
          'div',
          {
            className:
              'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-8'
          },
          React.createElement(
            'div',
            { className: 'text-center mb-8' },
            React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3' }, 'Welcome Back'),
            React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Sign in to access your 7up QC dashboard')
          ),

          error &&
            React.createElement(
              'div',
              {
                className:
                  'mb-6 p-4 bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-xl text-red-700 dark:text-red-300 text-sm shadow-lg'
              },
              error
            ),

          React.createElement(
            'form',
            { onSubmit: handleSubmit },
            React.createElement(
              'div',
              { className: 'space-y-5' },
              React.createElement(
                'div',
                { className: 'relative' },
                React.createElement(
                  'label',
                  {
                    className:
                      'absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium'
                  },
                  'Username'
                ),
                React.createElement('input', {
                  type: 'text',
                  name: 'username',
                  value: formData.username,
                  onChange: handleChange,
                  className:
                    'w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm',
                  disabled: loading,
                  placeholder: 'Enter your username'
                })
              ),

              React.createElement(
                'div',
                { className: 'relative' },
                React.createElement(
                  'label',
                  {
                    className:
                      'absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium'
                  },
                  'Password'
                ),
                React.createElement('input', {
                  type: 'password',
                  name: 'password',
                  value: formData.password,
                  onChange: handleChange,
                  className:
                    'w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm',
                  disabled: loading,
                  placeholder: 'Enter your password'
                })
              ),

              React.createElement(
                'button',
                {
                  type: 'submit',
                  disabled: loading,
                  className:
                    'w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white py-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none border-0'
                },
                loading ? 'Signing in...' : 'Sign In'
              ),

              React.createElement(
                'div',
                { className: 'flex items-center justify-between pt-2' },
                React.createElement(
                  'a',
                  {
                    href: '/password-reset/',
                    className: 'text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium'
                  },
                  'Forgot password?'
                ),
                React.createElement(
                  'div',
                  { className: 'text-sm text-gray-600 dark:text-gray-400' },
                  'New here? ',
                  React.createElement(
                    'a',
                    {
                      href: '/signup/',
                      className: 'text-blue-600 dark:text-blue-400 hover:underline font-medium'
                    },
                    'Sign up'
                  )
                )
              )
            )
          )
        )
      )
    )
  );
}

export function mountLogin() {
  const rootEl = document.getElementById('react-root');
  if (!rootEl) return () => {};
  const root = ReactDOM.createRoot(rootEl);
  root.render(React.createElement(LoginPage));
  return () => root.unmount();
}
