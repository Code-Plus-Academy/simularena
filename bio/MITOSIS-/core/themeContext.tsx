'use client';

/**
 * THEME CONTEXT & 3D LIGHTING ADAPTATION SYSTEM
 * 
 * Provides unified theme management ('dark' | 'light') across:
 * - 3D WebGL Canvas (background clear color, ambient/directional lighting, shadows, fog)
 * - HUD, Inspector, Navigation, and Modals via semantic CSS tokens
 * - Reduced motion & high contrast user preferences
 */

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

import { THEME_3D_LIGHTING, type AppTheme, type Scene3DLighting } from './themeTokens.ts';
export { THEME_3D_LIGHTING, type AppTheme, type Scene3DLighting };

interface ThemeContextType {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  lighting: Scene3DLighting;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<AppTheme>('light');
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [highContrast, setHighContrast] = useState<boolean>(false);

  // Initialize theme from system preference or localStorage if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('bio_explorer_theme') as AppTheme;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setThemeState(savedTheme);
      } else {
        setThemeState('light');
      }

      const savedMotion = localStorage.getItem('bio_explorer_reduced_motion');
      if (savedMotion !== null) {
        setReducedMotion(savedMotion === 'true');
      } else if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setReducedMotion(true);
      }
    }
  }, []);

  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('bio_explorer_theme', newTheme);
      document.documentElement.classList.toggle('dark', newTheme === 'dark');
      document.documentElement.classList.toggle('light', newTheme === 'light');
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const toggleReducedMotion = () => {
    setReducedMotion((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('bio_explorer_reduced_motion', String(next));
      }
      return next;
    });
  };

  const toggleHighContrast = () => {
    setHighContrast((prev) => !prev);
  };

  const lighting = useMemo(() => THEME_3D_LIGHTING[theme], [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        lighting,
        reducedMotion,
        toggleReducedMotion,
        highContrast,
        toggleHighContrast
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    // Fallback for isolated component tests outside provider
    return {
      theme: 'dark',
      setTheme: () => {},
      toggleTheme: () => {},
      lighting: THEME_3D_LIGHTING.dark,
      reducedMotion: false,
      toggleReducedMotion: () => {},
      highContrast: false,
      toggleHighContrast: () => {}
    };
  }
  return ctx;
};
