import { useCallback, useEffect, useRef, useState } from 'react';
import Login from './components/Login';
import Chat from './components/Chat';
import EventLog from './components/EventLog';
import { useAuthSync } from './hooks/useAuthSync';
import { useThemeSync } from './hooks/useThemeSync';
import { useReadSync } from './hooks/useReadSync';
import { useSharedSocket } from './hooks/useSharedSocket';
import type { Log, LogEntry, Message } from './types';

export default function App() {
  // Per-tab switch used to demonstrate the problem.
  const [listening, setListening] = useState(true);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const entryId = useRef(0);

  const log = useCallback<Log>((via, text) => {
    const entry = { id: ++entryId.current, via, text, time: new Date().toLocaleTimeString() };
    setEntries((list) => [entry, ...list].slice(0, 12));
  }, []);

  const { user, login, logout } = useAuthSync(listening, log);
  const { theme, toggleTheme } = useThemeSync(listening, log);
  const { lastRead, markRead, resetRead } = useReadSync(listening, log);
  const { messages, tabs, send } = useSharedSocket(user, log);

  // Your own messages never count as unread.
  const isUnread = (m: Message) => m.id > lastRead && m.author !== user;
  const unread = user ? messages.filter(isUnread).length : 0;

  useEffect(() => {
    document.title = unread ? `(${unread}) TeamChat` : 'TeamChat';
  }, [unread]);

  return (
    <main>
      <header className="row">
        <h1>TeamChat</h1>
        <div className="row">
          <label className="switch">
            <input
              type="checkbox"
              checked={listening}
              onChange={(e) => setListening(e.target.checked)}
            />
            Sync login, theme and read status in this tab
          </label>
          <span className="pill">Connected tabs: {tabs}</span>
          <button onClick={toggleTheme}>{theme === 'light' ? 'Dark' : 'Light'} mode</button>
          {user && (
            <button
              onClick={() => {
                logout();
                resetRead();
              }}
            >
              Log out {user}
            </button>
          )}
        </div>
      </header>

      <div className="grid">
        {user ? (
          <Chat
            messages={messages}
            isUnread={isUnread}
            unread={unread}
            onSend={send}
            onMarkRead={() => {
              const newest = messages.at(-1);
              if (newest) markRead(newest.id);
            }}
          />
        ) : (
          <Login onLogin={login} />
        )}
        <EventLog entries={entries} />
      </div>
    </main>
  );
}