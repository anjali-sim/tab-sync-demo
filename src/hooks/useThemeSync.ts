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
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (listening) setTheme(readTheme());
  }, [listening]);

  useStorageEvent(KEYS.theme, (value) => {
    if (!listening) return;
    setTheme(value === 'dark' ? 'dark' : 'light');
    log('storage event', `Theme changed to ${value}`);
  });

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem(KEYS.theme, next);
    setTheme(next);
  };

  return { theme, toggleTheme };
}
