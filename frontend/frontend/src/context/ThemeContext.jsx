import { createContext, useContext, useEffect, useState } from 'react';

export const THEMES = [
  {
    id: 'royal-cobalt',
    name: 'Royal Cobalt',
    bg: '#163896',
    bgDeep: '#0d2261',
    accent: '#ffdb3b',
    highlight: '#ffffff',
    cardBg: 'rgba(8, 17, 46, 0.82)',
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Slate',
    bg: '#0f172a',
    bgDeep: '#020617',
    accent: '#ffdb3b',
    highlight: '#38bdf8',
    cardBg: 'rgba(15, 23, 42, 0.88)',
  },
  {
    id: 'citrus-pop',
    name: 'Citrus Pop',
    bg: '#c73a18',
    bgDeep: '#8c240c',
    accent: '#ffe6a3',
    highlight: '#ffdb3b',
    cardBg: 'rgba(38, 12, 7, 0.82)',
  },
  {
    id: 'grape-fizz',
    name: 'Grape Fizz',
    bg: '#4e1e78',
    bgDeep: '#31104f',
    accent: '#ffd43b',
    highlight: '#7dd3fc',
    cardBg: 'rgba(22, 8, 36, 0.84)',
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
