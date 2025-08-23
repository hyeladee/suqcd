// Diagnostic Page - Shows loading status visually

function DiagnosticPage() {
    // No hooks, just return static diagnostic info
    const checks = [];
    
    // Check what's available
    checks.push(`React: ${typeof React !== 'undefined'}`);
    checks.push(`ReactDOM: ${typeof ReactDOM !== 'undefined'}`);
    checks.push(`SUQCD_API: ${!!window.SUQCD_API}`);
    checks.push(`SUQCD_HOOKS: ${!!window.SUQCD_HOOKS}`);
    checks.push(`SUQCD_COMPONENTS: ${!!window.SUQCD_COMPONENTS}`);
    checks.push(`SUQCD_PAGES: ${!!window.SUQCD_PAGES}`);
    checks.push(`SUQCD_VALIDATION: ${!!window.SUQCD_VALIDATION}`);
    checks.push(`SUQCD_STYLES: ${!!window.SUQCD_STYLES}`);
    
    if (window.SUQCD_HOOKS) {
        checks.push(`useAuth: ${!!window.SUQCD_HOOKS.useAuth}`);
        checks.push(`useToast: ${!!window.SUQCD_HOOKS.useToast}`);
        checks.push(`ToastProvider: ${!!window.SUQCD_HOOKS.ToastProvider}`);
    }
    
    if (window.SUQCD_PAGES) {
        checks.push(`DemoPage: ${!!window.SUQCD_PAGES.DemoPage}`);
        checks.push(`SimpleTestPage: ${!!window.SUQCD_PAGES.SimpleTestPage}`);
        checks.push(`DiagnosticPage: ${!!window.SUQCD_PAGES.DiagnosticPage}`);
    }
    
    if (window.SUQCD_COMPONENTS) {
        checks.push(`Button: ${!!window.SUQCD_COMPONENTS.Button}`);
        checks.push(`Alert: ${!!window.SUQCD_COMPONENTS.Alert}`);
        checks.push(`Input: ${!!window.SUQCD_COMPONENTS.Input}`);
    }
    
    return React.createElement('div', { 
        style: { 
            minHeight: '100vh', 
            backgroundColor: '#f3f4f6', 
            padding: '20px',
            fontFamily: 'Arial, sans-serif'
        } 
    },
        React.createElement('div', { 
            style: { 
                maxWidth: '800px', 
                margin: '0 auto',
                backgroundColor: 'white',
                padding: '20px',
                borderRadius: '8px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }
        },
            React.createElement('h1', { 
                style: { 
                    fontSize: '24px', 
                    fontWeight: 'bold', 
                    marginBottom: '20px',
                    color: '#1f2937'
                } 
            }, 'Diagnostic Page'),
            
            React.createElement('p', { 
                style: { 
                    fontSize: '16px', 
                    marginBottom: '20px',
                    color: '#6b7280'
                } 
            }, 'This page shows what components are loaded. Current URL: ' + window.location.pathname),
            
            React.createElement('h2', { 
                style: { 
                    fontSize: '18px', 
                    fontWeight: 'bold', 
                    marginBottom: '10px',
                    color: '#1f2937'
                } 
            }, 'Component Status:'),
            
            React.createElement('div', { 
                style: { 
                    backgroundColor: '#f9fafb', 
                    padding: '15px', 
                    borderRadius: '4px',
                    border: '1px solid #e5e7eb'
                } 
            },
                checks.map((check, index) => 
                    React.createElement('div', { 
                        key: index,
                        style: { 
                            padding: '5px 0',
                            borderBottom: index < checks.length - 1 ? '1px solid #e5e7eb' : 'none',
                            fontFamily: 'monospace',
                            fontSize: '14px'
                        }
                    }, check)
                )
            ),
            
            React.createElement('div', { 
                style: { 
                    marginTop: '20px',
                    display: 'flex',
                    gap: '10px',
                    flexWrap: 'wrap'
                }
            },
                React.createElement('a', { 
                    href: '/v2/demo/',
                    style: {
                        display: 'inline-block',
                        padding: '10px 15px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '4px',
                        fontSize: '14px'
                    }
                }, 'Go to Demo (Working)'),
                
                React.createElement('a', { 
                    href: '/v2/',
                    style: {
                        display: 'inline-block',
                        padding: '10px 15px',
                        backgroundColor: '#6b7280',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: '4px',
                        fontSize: '14px'
                    }
                }, 'Go to Landing'),
                
                React.createElement('button', { 
                    onClick: () => window.location.reload(),
                    style: {
                        padding: '10px 15px',
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '14px',
                        cursor: 'pointer'
                    }
                }, 'Reload Page')
            )
        )
    );
}

// Expose globally
window.SUQCD_PAGES = window.SUQCD_PAGES || {};
window.SUQCD_PAGES.DiagnosticPage = DiagnosticPage;