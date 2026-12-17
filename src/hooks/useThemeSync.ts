import { useEffect, useState } from 'react';
import { KEYS } from '../sync/storage';
import type { Log } from '../types';
import { useStorageEvent } from './useStorageEvent';

type Theme = 'light' | 'dark';

const readTheme = (): Theme =>
  localStorage.getItem(KEYS.theme) === 'dark' ? 'dark' : 'light';

// Theme uses ONLY the storage event: persisted and synced in one step.
export function useThemeSync(listening: boolean, log: Log) {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    // Sets <html data-theme="...">, which styles.css uses to switch colours.
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    // Sync switched back on: catch up with the saved theme.
    if (listening) setTheme(readTheme());
  }, [listening]);

  // Another tab changed the theme.
  useStorageEvent(KEYS.theme, (value) => {
    if (!listening) return;
    setTheme(value === 'dark' ? 'dark' : 'light');
    log('storage event', `Theme changed to ${value}`);
  });

  // No broadcast needed: setItem already fires the storage event in other tabs.
  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem(KEYS.theme, next);
    setTheme(next);
  };

  return { theme, toggleTheme };
}
