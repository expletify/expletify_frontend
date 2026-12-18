import { useState, useEffect } from 'react';

type Theme = 'light' | 'dark';

//export function useWebsiteTheme() {
// const [theme, setTheme] = useState<Theme>(() => {
//   // 1. Check local storage
//   const savedTheme = localStorage.getItem('website-theme');
//  if (savedTheme === 'light' || savedTheme === 'dark') {
//     return savedTheme;
//   }
//   // 2. Check system preference
//  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
//    return 'dark';
//   }
//   // 3. Default to light
//   return 'light';
// });
//
//  useEffect(() => {
//    const root = document.documentElement;
//    if (theme === 'dark') {
//      root.classList.add('theme-dark');
//    } else {
//      root.classList.remove('theme-dark');
//    }
//    localStorage.setItem('website-theme', theme);
//  }, [theme]);
//
//  const toggleTheme = () => {
//    setTheme(prev => prev === 'light' ? 'dark' : 'light');
//  };
//
//  return { theme, toggleTheme };
//}
export function useWebsiteTheme() {
  const theme: Theme = 'light';

  useEffect(() => {
    // Always light: remove dark class and clear any old saved choice
    document.documentElement.classList.remove('theme-dark');
    try {
      localStorage.removeItem('website-theme');
    } catch { }
  }, []);

  // Kept as a no-op so existing imports/usages don't break
  const toggleTheme = () => { };

  return { theme, toggleTheme };
}
