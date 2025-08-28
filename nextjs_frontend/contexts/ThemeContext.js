'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getInitialTheme, applyTheme } from '../lib/utils';

const ThemeContext = createContext({});

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('system');
  const [isDark, setIsDark] = useState(false);

  // Initialize theme
  useEffect(() => {
    const { savedTheme, shouldUseDark } = getInitialTheme();
    setTheme(savedTheme);
    setIsDark(shouldUseDark);
    
    // Apply theme immediately
    if (shouldUseDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleSystemThemeChange = (e) => {
      if (theme === 'system') {
        setIsDark(e.matches);
        if (e.matches) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        window.dispatchEvent(new CustomEvent('theme:change', { detail: theme }));
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, [theme]);

  // Listen for theme change events
  useEffect(() => {
    const handleThemeChange = (e) => {
      setTheme(e.detail);
    };

    window.addEventListener('theme:change', handleThemeChange);
    return () => window.removeEventListener('theme:change', handleThemeChange);
  }, []);

  const toggleTheme = () => {
    const themes = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    
    const shouldUseDark = applyTheme(nextTheme);
    setTheme(nextTheme);
    setIsDark(shouldUseDark);
  };

  const setCurrentTheme = (newTheme) => {
    const shouldUseDark = applyTheme(newTheme);
    setTheme(newTheme);
    setIsDark(shouldUseDark);
  };

  const value = {
    theme,
    isDark,
    toggleTheme,
    setTheme: setCurrentTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}