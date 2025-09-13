'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('system');
  const [resolvedTheme, setResolvedTheme] = useState('light');
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize theme on client side only
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const savedTheme = localStorage.getItem('theme') || 'system';
    setTheme(savedTheme);
    applyThemeToDOM(savedTheme);
    setIsInitialized(true);
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemThemeChange = (e) => {
      if (theme === 'system') {
        const shouldUseDark = e.matches;
        document.documentElement.classList.toggle('dark', shouldUseDark);
        setResolvedTheme(shouldUseDark ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, [theme]);

  const applyThemeToDOM = (newTheme) => {
    if (typeof window === 'undefined') return;
    
    if (newTheme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', prefersDark);
      setResolvedTheme(prefersDark ? 'dark' : 'light');
    } else {
      const isDark = newTheme === 'dark';
      document.documentElement.classList.toggle('dark', isDark);
      setResolvedTheme(newTheme);
    }
  };

  const applyTheme = (newTheme) => {
    setTheme(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme);
    }
    applyThemeToDOM(newTheme);

    // Dispatch event for backwards compatibility
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('theme:change', { detail: newTheme }));
    }
  };

  const toggleTheme = () => {
    const themes = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    applyTheme(nextTheme);
  };

  const value = {
    theme,
    resolvedTheme,
    setTheme: applyTheme,
    toggleTheme,
    isInitialized
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}