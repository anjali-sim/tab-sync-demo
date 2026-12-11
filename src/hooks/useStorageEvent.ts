import { useEffect, useRef } from 'react';

// CONCEPT 2: the storage event.
// Fires only in OTHER tabs when localStorage changes.
export function useStorageEvent(key: string, handler: (value: string | null) => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    const listener = (e: StorageEvent) => {
      if (e.key === key) ref.current(e.newValue);
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }, [key]);
}
