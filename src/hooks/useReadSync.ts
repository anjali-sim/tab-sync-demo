import { useEffect, useState } from 'react';
import { KEYS } from '../sync/storage';
import type { Log } from '../types';
import { broadcast } from '../sync/channel';
import { useChannel } from './useChannel';

const readValue = () => Number(localStorage.getItem(KEYS.lastRead) || 0);

// Unread state: saved in localStorage, announced over BroadcastChannel.
// lastRead is the id of the newest message read. Higher ids are unread.
export function useReadSync(listening: boolean, log: Log) {
  const [lastRead, setLastRead] = useState(readValue);

  useEffect(() => {
    // Sync switched back on: catch up with the saved value.
    if (listening) setLastRead(readValue());
  }, [listening]);

  // Another tab marked messages as read, or logged out.
  useChannel((event) => {
    if (!listening) return;
    if (event.type === 'READ') {
      setLastRead(event.lastRead);
      log('BroadcastChannel', 'Messages marked as read');
    }
    if (event.type === 'LOGOUT') setLastRead(0);
  });

  // Save, update this tab, then tell the other tabs.
  const markRead = (id: number) => {
    localStorage.setItem(KEYS.lastRead, String(id));
    setLastRead(id);
    broadcast({ type: 'READ', lastRead: id });
  };

  // Local reset on logout: this tab never receives its own LOGOUT broadcast.
  const resetRead = () => setLastRead(0);

  return { lastRead, markRead, resetRead };
}
