'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import UniversalNavbar from '../components/UniversalNavbar';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password1: '',
    password2: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { signup } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.username || !formData.email || !formData.password1 || !formData.password2) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password1 !== formData.password2) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password1.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signup(formData);
      router.push('/');
    } catch (err) {
      setError(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8">
      <UniversalNavbar showNavbar={true} />
      <div className="relative min-h-screen flex items-center justify-center px-4">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-green-200/20 dark:bg-green-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 w-full max-w-md mx-auto">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                Join 7up QC
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Create your account to get started with quality control
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50/80 dark:bg-red-900/20 backdrop-blur-sm border border-red-200/50 dark:border-red-800/50 rounded-xl text-red-700 dark:text-red-300 text-sm shadow-lg">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                <div className="relative">
                  <label className="absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium">
                    Username *
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    disabled={loading}
                    placeholder="Choose a username"
                  />
                </div>

                <div className="relative">
                  <label className="absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    disabled={loading}
                    placeholder="Enter your email"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <label className="absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm"
                      disabled={loading}
                      placeholder="First name"
                    />
                  </div>
                  <div className="relative">
                    <label className="absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm"
                      disabled={loading}
                      placeholder="Last name"
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className="absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium">
                    Password *
                  </label>
                  <input
                    type="password"
                    name="password1"
                    value={formData.password1}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    disabled={loading}
                    placeholder="Create a password"
                  />
                </div>

                <div className="relative">
                  <label className="absolute -top-2 left-3 text-xs bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm px-2 text-gray-600 dark:text-gray-300 z-10 font-medium">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    name="password2"
                    value={formData.password2}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300/50 dark:border-gray-600/50 p-4 text-sm bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    disabled={loading}
                    placeholder="Confirm your password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-green-400 disabled:to-green-500 text-white py-4 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:transform-none border-0"
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>

                <div className="text-center pt-2">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Already have an account?{' '}
                    <Link
                      href="/login"
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      Sign in here
                    </Link>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}