import { useEffect, useRef, useState } from 'react';
import { subscribe, sendToWorker } from '../sync/socket';
import type { Log, Message } from '../types';

// Connects React to the SharedWorker. The worker owns the messages; tabs only display them.
export function useSharedSocket(user: string | null, log: Log) {
  const [state, setState] = useState<{ messages: Message[]; tabs: number }>({
    messages: [],
    tabs: 0,
  });
  // Previous tab count, so we log only when it changes.
  const tabsRef = useRef(0);

  // Each snapshot has the full message list, so a new tab is up to date immediately.
  useEffect(
    () =>
      subscribe(({ messages, tabs }) => {
        if (tabs !== tabsRef.current) {
          tabsRef.current = tabs;
          log('SharedWorker', `${tabs} tab(s) connected`);
        }
        setState({ messages, tabs });
      }),
    [log]
  );

  // Start the chat after login. Safe from several tabs: the worker starts only once.
  useEffect(() => {
    if (user) sendToWorker({ type: 'START' });
  }, [user]);

  // Not added locally: the worker sends it back to every tab, including this one.
  const send = (text: string) => {
    if (user) sendToWorker({ type: 'SEND', author: user, text });
  };

  return { ...state, send };
}
