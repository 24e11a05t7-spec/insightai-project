import { useState, useEffect } from 'react';
import type { Theme } from '../types';

/**
 * Manages the application theme (dark/light).
 * Applies the "light" class to the document root so Tailwind's CSS variables
 * update accordingly.
 */
export function useTheme(defaultTheme: Theme = 'dark') {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  const toggle = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return { theme, toggle };
}
