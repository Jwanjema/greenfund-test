import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Simplify theme handling for now: force light theme to avoid unwanted dark-mode UI
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved || 'light';
  });

  // Always use light color scheme while we stabilize styles
  const [colorScheme, setColorScheme] = useState('light');

  useEffect(() => {
    // persist choice but do not apply system dark-mode automatically
    localStorage.setItem('theme', theme);
    setColorScheme('light');
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'system';
      return 'light';
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, colorScheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);