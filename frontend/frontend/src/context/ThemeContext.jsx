import { createContext, useContext, useEffect, useState } from 'react';

export const THEMES = [
  {
    id: 'lime-moss',
    name: 'Lime Moss',
    bg: '#608a13',
    bgDeep: '#436409',
    accent: '#deffa1',
    highlight: '#ffdb3b',
    cardBg: 'rgba(18, 28, 8, 0.78)',
  },
  {
    id: 'royal-cobalt',
    name: 'Royal Cobalt',
    bg: '#163896',
    bgDeep: '#0d2261',
    accent: '#ffdb3b',
    highlight: '#deffa1',
    cardBg: 'rgba(8, 17, 46, 0.80)',
  },
  {
    id: 'citrus-pop',
    name: 'Citrus Pop',
    bg: '#c73a18',
    bgDeep: '#8c240c',
    accent: '#ffe6a3',
    highlight: '#deffa1',
    cardBg: 'rgba(38, 12, 7, 0.80)',
  },
  {
    id: 'grape-fizz',
    name: 'Grape Fizz',
    bg: '#4e1e78',
    bgDeep: '#31104f',
    accent: '#d9ff70',
    highlight: '#ffdb3b',
    cardBg: 'rgba(22, 8, 36, 0.80)',
  },
];

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeIndex, setThemeIndex] = useState(() => {
    try {
      const saved = localStorage.getItem('ipl_jl_theme_index');
      const parsed = saved !== null ? parseInt(saved, 10) : 0;
      return parsed >= 0 && parsed < THEMES.length ? parsed : 0;
    } catch {
      return 0;
    }
  });

  const theme = THEMES[themeIndex];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--jl-bg', theme.bg);
    root.style.setProperty('--jl-bg-deep', theme.bgDeep);
    root.style.setProperty('--jl-accent', theme.accent);
    root.style.setProperty('--jl-highlight', theme.highlight);
    root.style.setProperty('--jl-card-bg', theme.cardBg);
    try {
      localStorage.setItem('ipl_jl_theme_index', String(themeIndex));
    } catch {
      /* ignore */
    }
  }, [theme, themeIndex]);

  const cycleTheme = () => {
    setThemeIndex((prev) => (prev + 1) % THEMES.length);
  };

  return (
    <ThemeContext.Provider value={{ theme, themeIndex, cycleTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
