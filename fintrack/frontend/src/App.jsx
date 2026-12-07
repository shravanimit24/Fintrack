import { useState, useEffect } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';

export default function App() {
  const [, refresh] = useState(0); // changing this re-draws the page
  const [theme, setTheme] = useState(
    localStorage.getItem('theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  );

  // whenever the theme changes, tell the page and remember the choice
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  const loggedIn = localStorage.getItem('token');
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    refresh((n) => n + 1);
  };

  return loggedIn
    ? <Dashboard name={localStorage.getItem('name')} onLogout={logout} theme={theme} onToggleTheme={toggleTheme} />
    : <Login onLogin={() => refresh((n) => n + 1)} />;
}