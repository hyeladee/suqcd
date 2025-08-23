// Main App Controller and Router

function App() {
    console.log('App component initializing...');
    const [currentPage, setCurrentPage] = React.useState('landing');
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);

    // Determine current page from URL
    React.useEffect(() => {
        const determinePage = () => {
            const path = window.location.pathname;
            const hash = window.location.hash;
            
            // Map v2 URLs to pages
            if (path.includes('/v2/login/')) {
                setCurrentPage('login');
            } else if (path.includes('/v2/signup/')) {
                setCurrentPage('signup');
            } else if (path.includes('/v2/check-grade/')) {
                setCurrentPage('check-grade');
            } else if (path.includes('/v2/laboratory/')) {
                setCurrentPage('laboratory');
            } else if (path.includes('/v2/shipments/')) {
                setCurrentPage('shipments');
            } else if (path.includes('/v2/demo/')) {
                setCurrentPage('demo');
            } else if (path.includes('/v2/test/')) {
                setCurrentPage('test');
            } else if (path.includes('/v2/simple-test/')) {
                setCurrentPage('simple-test');
            } else if (path.includes('/v2/diagnostic/')) {
                setCurrentPage('diagnostic');
            } else if (path.includes('/v2/')) {
                setCurrentPage('landing');
            } else {
                // Fallback for non-v2 URLs (redirect to v2)
                setCurrentPage('landing');
            }
            
            setLoading(false);
        };

        determinePage();

        // Listen for URL changes
        window.addEventListener('popstate', determinePage);
        return () => window.removeEventListener('popstate', determinePage);
    }, []);

    const renderPage = () => {
        try {
            console.log('Rendering page:', currentPage);
            let PageComponent;
            
            switch (currentPage) {
                case 'login':
                    PageComponent = window.SUQCD_PAGES.LoginPage;
                    break;
                case 'signup':
                    PageComponent = window.SUQCD_PAGES.SignupPage;
                    break;
                case 'check-grade':
                    PageComponent = window.SUQCD_PAGES.CheckGradePage;
                    break;
                case 'laboratory':
                    PageComponent = window.SUQCD_PAGES.LaboratoryPage;
                    break;
                case 'shipments':
                    PageComponent = window.SUQCD_PAGES.ShipmentsPage;
                    break;
                case 'demo':
                    PageComponent = window.SUQCD_PAGES.DemoPage;
                    break;
                case 'simple-test':
                    PageComponent = window.SUQCD_PAGES.SimpleTestPage;
                    break;
                case 'diagnostic':
                    PageComponent = window.SUQCD_PAGES.DiagnosticPage;
                    break;
                case 'test':
                    PageComponent = window.SUQCD_PAGES.DiagnosticPage;
                    break;
                case 'landing':
                default:
                    PageComponent = window.SUQCD_PAGES.LandingPage;
                    break;
            }
            
            if (!PageComponent) {
                throw new Error(`Page component not found for: ${currentPage}`);
            }
            
            console.log('Creating element for:', currentPage, 'with component:', !!PageComponent);
            return React.createElement(PageComponent);
        } catch (err) {
            console.error('Error rendering page:', err);
            setError(err.message);
            return React.createElement('div', { className: 'min-h-screen flex items-center justify-center' },
                React.createElement('div', { className: 'text-center' },
                    React.createElement('h1', { className: 'text-2xl font-bold text-red-600 mb-4' }, 'Error Loading Page'),
                    React.createElement('p', { className: 'text-gray-600 mb-4' }, err.message),
                    React.createElement('a', { 
                        href: '/v2/',
                        className: 'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700'
                    }, 'Go to Home')
                )
            );
        }
    };

    if (loading) {
        return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 'Loading...')
            )
        );
    }

    if (error) {
        return React.createElement('div', { className: 'min-h-screen flex items-center justify-center' },
            React.createElement('div', { className: 'text-center' },
                React.createElement('h1', { className: 'text-2xl font-bold text-red-600 mb-4' }, 'Application Error'),
                React.createElement('p', { className: 'text-gray-600 mb-4' }, error),
                React.createElement('a', { 
                    href: '/v2/',
                    className: 'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700'
                }, 'Reload')
            )
        );
    }

    // Check if required components are loaded
    const hooksAvailable = !!window.SUQCD_HOOKS;
    const pagesAvailable = !!window.SUQCD_PAGES;
    console.log('Component check:', { hooksAvailable, pagesAvailable, currentPage });
    
    if (!hooksAvailable || !pagesAvailable) {
        return React.createElement('div', { className: 'flex items-center justify-center min-h-screen' },
            React.createElement('div', { className: 'text-center' },
                React.createElement('div', { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4' }),
                React.createElement('p', { className: 'text-gray-600 dark:text-gray-400' }, 
                    `Loading components... (hooks: ${hooksAvailable}, pages: ${pagesAvailable})`
                )
            )
        );
    }

    // Wrap with ToastProvider if available, otherwise render directly
    if (window.SUQCD_HOOKS && window.SUQCD_HOOKS.ToastProvider) {
        return React.createElement(window.SUQCD_HOOKS.ToastProvider, null,
            renderPage()
        );
    } else {
        console.warn('ToastProvider not available, rendering without toast support');
        return renderPage();
    }
}

// Initialize theme management
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'system';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = savedTheme === 'dark' || (savedTheme === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', shouldUseDark);
});

// Mount the app with proper loading checks
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded, checking for React and components...');
    
    function tryInitializeApp(attempts = 0) {
        const maxAttempts = 50; // 5 seconds total
        
        console.log(`Attempt ${attempts + 1}: Checking dependencies...`);
        
        // Check if React is loaded
        if (typeof React === 'undefined' || typeof ReactDOM === 'undefined') {
            console.log('React not loaded yet, retrying...');
            if (attempts < maxAttempts) {
                setTimeout(() => tryInitializeApp(attempts + 1), 100);
            } else {
                console.error('React failed to load after 5 seconds');
                showError('React failed to load. Please refresh the page.');
            }
            return;
        }
        
        // Check if key components are loaded
        const requiredComponents = ['SUQCD_PAGES', 'SUQCD_HOOKS'];
        const missing = requiredComponents.filter(comp => !window[comp]);
        
        if (missing.length > 0) {
            console.log(`Missing components: ${missing.join(', ')}, retrying...`);
            if (attempts < maxAttempts) {
                setTimeout(() => tryInitializeApp(attempts + 1), 100);
            } else {
                console.error(`Components failed to load: ${missing.join(', ')}`);
                showError(`Components failed to load: ${missing.join(', ')}`);
            }
            return;
        }
        
        // All dependencies loaded, initialize app
        console.log('All dependencies loaded, initializing React app...');
        const rootElement = document.getElementById('react-root');
        if (rootElement) {
            const root = ReactDOM.createRoot(rootElement);
            root.render(React.createElement(App));
            console.log('React app mounted successfully');
        } else {
            console.error('Root element not found');
            showError('Root element not found');
        }
    }
    
    function showError(message) {
        const rootElement = document.getElementById('react-root');
        if (rootElement) {
            rootElement.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh;">
                    <div style="text-align: center; padding: 20px;">
                        <h1 style="color: #dc2626; font-size: 24px; margin-bottom: 10px;">Failed to Load</h1>
                        <p style="color: #6b7280; margin-bottom: 20px;">${message}</p>
                        <button onclick="location.reload()" style="padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer;">
                            Reload Page
                        </button>
                        <br><br>
                        <a href="/v2/debug/" style="color: #3b82f6; text-decoration: underline;">
                            Debug Page
                        </a>
                    </div>
                </div>
            `;
        }
    }
    
    // Start initialization attempts
    tryInitializeApp();
});