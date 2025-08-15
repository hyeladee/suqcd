// React Landing Page Component
const { useState, useEffect } = React;
const { createRoot } = ReactDOM;

// Landing Page Component
function LandingPage() {
  const [userGroups, setUserGroups] = useState([]);
  const [stats, setStats] = useState({
    totalBatches: 0,
    totalShipments: 0,
    recentActivity: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user groups from global context
    if (window.SUQCD_USER_DATA) {
      setUserGroups(window.SUQCD_USER_DATA.groups || []);
    }

    // Load dashboard stats
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const [batchesRes, shipmentsRes] = await Promise.all([
        fetchFromAPI('/api/lab/batches/', { suppressGlobalError: true }).catch(() => ({ count: 0 })),
        fetchFromAPI('/api/trace/shipments/', { suppressGlobalError: true }).catch(() => ({ count: 0 }))
      ]);

      setStats({
        totalBatches: batchesRes.count || 0,
        totalShipments: shipmentsRes.count || 0,
        recentActivity: (batchesRes.count || 0) + (shipmentsRes.count || 0)
      });
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check user permissions
  const hasGroup = (group) => userGroups.includes(group);
  const isManager = hasGroup('Manager');
  const isLaboratory = hasGroup('Laboratory');
  const isTraceability = hasGroup('Traceability');

  // Navigation cards data
  const navigationCards = [
    {
      title: 'Laboratory',
      description: 'Manage batches and hourly analysis records',
      icon: '🧪',
      href: '/react/laboratory/',
      gradient: 'from-blue-500 to-blue-600',
      stats: `${stats.totalBatches} batches`,
      available: isLaboratory || isManager,
      disabled: false
    },
    {
      title: 'Trace Shipments',
      description: 'Track shipments and pallet information',
      icon: '📦',
      href: '/react/shipments/',
      gradient: 'from-green-500 to-green-600',
      stats: `${stats.totalShipments} shipments`,
      available: isTraceability || isManager,
      disabled: false
    },
    {
      title: 'Search Grade',
      description: 'Look up product grades and quality data',
      icon: '🔍',
      href: '/search-grade/',
      gradient: 'from-purple-500 to-purple-600',
      stats: 'Quick lookup',
      available: true,
      disabled: false
    },
    {
      title: 'Admin Dashboard',
      description: 'Administrative tools and system management',
      icon: '⚙️',
      href: '/admin-dashboard/',
      gradient: 'from-red-500 to-red-600',
      stats: 'Admin only',
      available: isManager,
      disabled: false
    }
  ];

  const availableCards = navigationCards.filter(card => card.available);

  if (loading) {
    return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
      React.createElement('div', { className: 'text-center' },
        React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading dashboard...')
      )
    );
  }

  return React.createElement('div', { className: 'min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700' },
    // Hero Section
    React.createElement('div', { className: 'pt-8 pb-16' },
      React.createElement('div', { className: 'max-w-7xl mx-auto px-4' },
        React.createElement('div', { className: 'text-center mb-12' },
          React.createElement('div', { className: 'flex items-center justify-center mb-6' },
            React.createElement('div', { className: 'w-16 h-16 bg-gradient-to-br from-blue-500 to-green-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg' },
              '7UP'
            )
          ),
          React.createElement('h1', { className: 'text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4' },
            'Quality Control Dashboard'
          ),
          React.createElement('p', { className: 'text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto' },
            'Comprehensive quality management system for 7up beverage production, from laboratory analysis to shipment traceability.'
          ),
          window.SUQCD_USER_DATA?.is_authenticated && React.createElement('div', { className: 'mt-6 inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 rounded-full shadow-lg' },
            React.createElement('div', { className: 'w-3 h-3 bg-green-500 rounded-full mr-3' }),
            React.createElement('span', { className: 'text-gray-700 dark:text-gray-300' },
              `Welcome back, ${window.SUQCD_USER_DATA.username}`
            )
          )
        ),

        // Quick Stats
        window.SUQCD_USER_DATA?.is_authenticated && React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-6 mb-12' },
          React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg text-center' },
            React.createElement('div', { className: 'text-3xl mb-2' }, '🧪'),
            React.createElement('div', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' }, stats.totalBatches),
            React.createElement('div', { className: 'text-gray-600 dark:text-gray-400' }, 'Total Batches')
          ),
          React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg text-center' },
            React.createElement('div', { className: 'text-3xl mb-2' }, '📦'),
            React.createElement('div', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' }, stats.totalShipments),
            React.createElement('div', { className: 'text-gray-600 dark:text-gray-400' }, 'Total Shipments')
          ),
          React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg text-center' },
            React.createElement('div', { className: 'text-3xl mb-2' }, '📊'),
            React.createElement('div', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100' }, stats.recentActivity),
            React.createElement('div', { className: 'text-gray-600 dark:text-gray-400' }, 'Total Records')
          )
        ),

        // Navigation Cards
        window.SUQCD_USER_DATA?.is_authenticated ? (
          React.createElement('div', null,
            React.createElement('h2', { className: 'text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-8' },
              'Available Modules'
            ),
            React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6' },
              availableCards.map(card =>
                React.createElement('a', {
                  key: card.title,
                  href: card.href,
                  className: `group relative bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 ${card.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`
                },
                  React.createElement('div', { className: `absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-5 rounded-2xl` }),
                  React.createElement('div', { className: 'relative z-10' },
                    React.createElement('div', { className: `text-4xl mb-4 transform group-hover:scale-110 transition-transform duration-300` },
                      card.icon
                    ),
                    React.createElement('h3', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100 mb-2' },
                      card.title
                    ),
                    React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-4 text-sm' },
                      card.description
                    ),
                    React.createElement('div', { className: `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${card.gradient} text-white` },
                      card.stats
                    )
                  ),
                  React.createElement('div', { className: `absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${card.gradient} rounded-b-2xl transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300` })
                )
              )
            ),
            
            // No access message
            availableCards.length === 0 && React.createElement('div', { className: 'text-center py-12' },
              React.createElement('div', { className: 'text-6xl mb-4' }, '🔒'),
              React.createElement('h3', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100 mb-2' },
                'No Modules Available'
              ),
              React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' },
                'Please contact your administrator to get access to the quality control modules.'
              )
            )
          )
        ) : (
          // Not authenticated
          React.createElement('div', { className: 'text-center py-12' },
            React.createElement('div', { className: 'bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg max-w-md mx-auto' },
              React.createElement('div', { className: 'text-4xl mb-4' }, '🔐'),
              React.createElement('h3', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100 mb-4' },
                'Authentication Required'
              ),
              React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-6' },
                'Please log in to access the quality control dashboard and manage your laboratory and traceability data.'
              ),
              React.createElement('a', {
                href: '/auth/login/',
                className: 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl'
              },
                React.createElement('span', null, '🚀'),
                'Login to Continue'
              )
            )
          )
        )
      )
    ),

    // Features Section
    React.createElement('div', { className: 'py-16 bg-white dark:bg-gray-800' },
      React.createElement('div', { className: 'max-w-7xl mx-auto px-4' },
        React.createElement('div', { className: 'text-center mb-12' },
          React.createElement('h2', { className: 'text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4' },
            'Comprehensive Quality Management'
          ),
          React.createElement('p', { className: 'text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto' },
            'Modern React-based interface for managing every aspect of your beverage quality control process.'
          )
        ),
        
        React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8' },
          // Feature cards
          [
            {
              icon: '🧪',
              title: 'Laboratory Analysis',
              description: 'Record and track CO₂, Titratable Acid, and Brix measurements with real-time quality grading.',
              features: ['Batch management', 'Hourly analysis', 'Spec compliance', 'Auto-grading']
            },
            {
              icon: '📦',
              title: 'Shipment Traceability',
              description: 'Complete pallet tracking from production to distribution with full datecode management.',
              features: ['Shipment records', 'Pallet tracking', 'Datecode generation', 'Grade verification']
            },
            {
              icon: '📊',
              title: 'Real-time Dashboard',
              description: 'Modern React interface with instant feedback, live updates, and responsive design.',
              features: ['Live updates', 'Mobile responsive', 'Dark mode', 'Fast performance']
            },
            {
              icon: '🔍',
              title: 'Quality Search',
              description: 'Quick lookup of product grades, batch information, and quality data across the system.',
              features: ['Grade lookup', 'Batch search', 'Quality history', 'Export data']
            },
            {
              icon: '🔒',
              title: 'Role-based Access',
              description: 'Secure access control with different permissions for Laboratory, Traceability, and Management.',
              features: ['User groups', 'Secure access', 'Audit trails', 'Permission control']
            },
            {
              icon: '⚡',
              title: 'API Integration',
              description: 'Full REST API integration with comprehensive endpoints for all quality control operations.',
              features: ['REST APIs', 'JWT auth', 'Real-time sync', 'Data validation']
            }
          ].map(feature =>
            React.createElement('div', {
              key: feature.title,
              className: 'bg-gray-50 dark:bg-gray-700 rounded-2xl p-6 hover:shadow-lg transition-shadow duration-300'
            },
              React.createElement('div', { className: 'text-3xl mb-4' }, feature.icon),
              React.createElement('h3', { className: 'text-xl font-bold text-gray-900 dark:text-gray-100 mb-3' },
                feature.title
              ),
              React.createElement('p', { className: 'text-gray-600 dark:text-gray-400 mb-4' },
                feature.description
              ),
              React.createElement('ul', { className: 'space-y-2' },
                feature.features.map(feat =>
                  React.createElement('li', {
                    key: feat,
                    className: 'flex items-center text-sm text-gray-600 dark:text-gray-400'
                  },
                    React.createElement('div', { className: 'w-2 h-2 bg-blue-500 rounded-full mr-3' }),
                    feat
                  )
                )
              )
            )
          )
        )
      )
    ),

    // Footer
    React.createElement('div', { className: 'py-8 border-t border-gray-200 dark:border-gray-700' },
      React.createElement('div', { className: 'max-w-7xl mx-auto px-4 text-center' },
        React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' },
          '© 2024 7up Quality Control System - React Frontend'
        )
      )
    )
  );
}

// Mount the app
const root = createRoot(document.getElementById('react-root'));
root.render(React.createElement(LandingPage));