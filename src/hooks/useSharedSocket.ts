import { useEffect, useRef, useState } from 'react';
import { subscribe, sendToWorker } from '../sync/socket';
import type { Log, Message } from '../types';

export function useSharedSocket(user: string | null, log: Log) {
  const [state, setState] = useState<{ messages: Message[]; tabs: number }>({
    messages: [],
    tabs: 0,
  });
  const tabsRef = useRef(0);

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

  useEffect(() => {
    if (user) sendToWorker({ type: 'START' });
  }, [user]);

  const send = (text: string) => {
    if (user) sendToWorker({ type: 'SEND', author: user, text });
  };

  return { ...state, send };
}
