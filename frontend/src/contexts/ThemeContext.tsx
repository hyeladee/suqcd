'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'dark' | 'light' | 'system';

interface ThemeProviderProps {
  children: ReactNode;
}

interface ThemeProviderState {
  theme: Theme;
  toggleTheme: () => void;
}

const initialState: ThemeProviderState = {
  theme: 'system',
  toggleTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

// Global theme management - exactly like Django template
declare global {
  interface Window {
    SUQCD_THEME?: {
      toggle: () => void;
      current: () => Theme;
    };
  }
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    // Initialize global theme system exactly like Django template
    let currentTheme: Theme = (localStorage.getItem('theme') as Theme) || 'system';
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme(newTheme: Theme) {
      currentTheme = newTheme;
      if (newTheme === 'system') {
        const prefersDark = mediaQuery.matches;
        document.documentElement.classList.toggle('dark', prefersDark);
      } else {
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
      }
      localStorage.setItem('theme', newTheme);
      setTheme(newTheme);

      console.log(`Applied theme: ${newTheme}, dark class present: ${document.documentElement.classList.contains('dark')}`);

      // Dispatch event for components to react
      window.dispatchEvent(new CustomEvent('theme:change', { detail: newTheme }));
    }

    function toggleTheme() {
      const themes: Theme[] = ['light', 'dark', 'system'];
      const currentIndex = themes.indexOf(currentTheme);
      const nextTheme = themes[(currentIndex + 1) % themes.length];
      applyTheme(nextTheme);
    }

    function getCurrentTheme() {
      return currentTheme;
    }

    function handleSystemThemeChange(e: MediaQueryListEvent) {
      if (currentTheme === 'system') {
        document.documentElement.classList.toggle('dark', e.matches);
        // Dispatch event for components to react
        window.dispatchEvent(new CustomEvent('theme:change', { detail: currentTheme }));
      }
    }

    // Listen for OS theme changes
    mediaQuery.addEventListener('change', handleSystemThemeChange);

    // Expose theme functions globally like Django template
    window.SUQCD_THEME = {
      toggle: toggleTheme,
      current: getCurrentTheme
    };

    // Initialize theme
    applyTheme(currentTheme);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, []);

  const value = {
    theme,
    toggleTheme: () => {
      if (window.SUQCD_THEME) {
        window.SUQCD_THEME.toggle();
      }
    },
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined)
    throw new Error('useTheme must be used within a ThemeProvider');

  return context;
};