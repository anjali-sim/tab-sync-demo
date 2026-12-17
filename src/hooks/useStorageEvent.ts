import { useEffect, useRef } from 'react';

// CONCEPT 2: the storage event.
// Fires only in OTHER tabs when localStorage changes.
export function useStorageEvent(key: string, handler: (value: string | null) => void) {
  // Always holds the latest handler, so we never use old state.
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    const listener = (e: StorageEvent) => {
      // The event fires for every key. newValue is null when the key was removed.
      if (e.key === key) ref.current(e.newValue);
    };
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  }, [key]);
}
