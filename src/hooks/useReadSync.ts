import { useEffect, useState } from 'react';
import { KEYS } from '../sync/storage';
import type { Log } from '../types';
import { broadcast } from '../sync/channel';
import { useChannel } from './useChannel';

const readValue = () => Number(localStorage.getItem(KEYS.lastRead) || 0);

// Unread state: saved in localStorage, announced over BroadcastChannel.
export function useReadSync(listening: boolean, log: Log) {
  const [lastRead, setLastRead] = useState(readValue);

  useEffect(() => {
    if (listening) setLastRead(readValue());
  }, [listening]);

  useChannel((event) => {
    if (!listening) return;
    if (event.type === 'READ') {
      setLastRead(event.lastRead);
      log('BroadcastChannel', 'Messages marked as read');
    }
    if (event.type === 'LOGOUT') setLastRead(0);
  });

  const markRead = (id: number) => {
    localStorage.setItem(KEYS.lastRead, String(id));
    setLastRead(id);
    broadcast({ type: 'READ', lastRead: id });
  };

  // Local reset on logout: this tab never receives its own LOGOUT broadcast.
  const resetRead = () => setLastRead(0);

  return { lastRead, markRead, resetRead };
}
