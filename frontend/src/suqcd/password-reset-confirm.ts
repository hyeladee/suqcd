// @ts-nocheck
'use client';

import React from 'react';
import { createRoot } from 'react-dom/client';

const ReactDOM = { createRoot };

function fetchFromAPI(...args) {
  return window.fetchFromAPI(...args);
}

// Password Reset Confirm Component
function PasswordResetConfirmPage() {
  const [formData, setFormData] = React.useState({
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState(false);
  const [uid, setUid] = React.useState('');
  const [token, setToken] = React.useState('');

  React.useEffect(() => {
    // Extract uid and token from URL path
    const pathParts = window.location.pathname.split('/');
    const uidIndex = pathParts.indexOf('confirm') + 1;
    const tokenIndex = uidIndex + 1;

    if (pathParts[uidIndex] && pathParts[tokenIndex]) {
      setUid(pathParts[uidIndex]);
      setToken(pathParts[tokenIndex]);
    } else {
      setError('Invalid reset link');
    }
  }, []);

  const handleChange = e => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await fetchFromAPI('/api/auth/password-reset/confirm/', {
        method: 'POST',
        body: JSON.stringify({
          uid,
          token,
          password: formData.password
        })
      });

      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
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
                'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-8 text-center'
            },
            React.createElement(
              'div',
              { className: 'w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6' },
              React.createElement(
                'div',
                { className: 'w-8 h-8 border-2 border-green-600 rounded-full flex items-center justify-center' },
                React.createElement('div', {
                  className: 'w-2 h-4 border-r-2 border-b-2 border-green-600 transform rotate-45 -translate-y-0.5'
                })
              )
            ),
            React.createElement('h1', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3' }, 'Password Reset Successfully'),
            React.createElement(
              'p',
              { className: 'text-gray-600 dark:text-gray-400 mb-6 leading-relaxed' },
              'Your password has been reset successfully. You can now sign in with your new password.'
            ),
            React.createElement(
              'a',
              {
                href: '/login/',
                className:
                  'inline-block bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02]'
              },
              'Sign In Now'
            )
          )
        )
      )
    );
  }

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
            React.createElement('h1', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3' }, 'Set New Password'),
            React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Enter your new password below')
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
                  'New Password'
                ),
                React.createElement('input', {
                  type: 'password',
                  name: 'password',
                  value: formData.password,
                  onChange: handleChange,
                  className:
                    'w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm',
                  disabled: loading,
                  placeholder: 'Enter your new password'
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
                  'Confirm Password'
                ),
                React.createElement('input', {
                  type: 'password',
                  name: 'confirmPassword',
                  value: formData.confirmPassword,
                  onChange: handleChange,
                  className:
                    'w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm',
                  disabled: loading,
                  placeholder: 'Confirm your new password'
                })
              ),

              React.createElement(
                'button',
                {
                  type: 'submit',
                  disabled: loading || !uid || !token,
                  className:
                    'w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white py-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none border-0'
                },
                loading ? 'Resetting...' : 'Reset Password'
              ),

              React.createElement(
                'div',
                { className: 'text-center pt-2' },
                React.createElement(
                  'a',
                  {
                    href: '/login/',
                    className: 'text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium'
                  },
                  'Back to Sign In'
                )
              )
            )
          )
        )
      )
    )
  );
}

export function mountPasswordResetConfirm() {
  const rootEl = document.getElementById('react-root');
  if (!rootEl) return () => {};
  const root = ReactDOM.createRoot(rootEl);
  root.render(React.createElement(PasswordResetConfirmPage));
  return () => root.unmount();
}
