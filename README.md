# TeamChat: multi-tab sync demo

A small React + TypeScript app that shows how to keep several browser tabs
in sync: login state, theme, unread messages and a shared chat connection.

No backend is needed. Everything runs in the browser.

## Run it

Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev

Open http://localhost:5173 in two or three windows of the same browser.
A normal window and a private window do not sync with each other.

Other commands:

    npm run build      # type-check and build to dist/
    npm run preview    # serve the built app
    npm run typecheck  # type-check only

## Try it

- **Log in or out** in one tab. The other tabs follow.
- **Switch dark mode.** The other tabs switch too.
- **Wait for messages.** A bot message arrives every 8 seconds. Unread counts
  show in each tab and in the tab title. "Mark all as read" clears them everywhere.
- **Send a message.** It appears in every tab.
- **Open or close a tab** and watch "Connected tabs" change.
- **Untick "Sync login, theme and read status in this tab"** to see what happens
  without sync: that tab ignores logins, logouts, theme and read changes from
  the other tabs. Chat is not affected by this switch.

The **Sync event log** on the right shows what each tab received and through
which mechanism.

## How it works

| Mechanism | Used for | Files |
|---|---|---|
| BroadcastChannel | Login, logout, read status | `src/sync/channel.ts`, `src/hooks/useChannel.ts` |
| `storage` event | Theme, and as a fallback for login | `src/hooks/useStorageEvent.ts`, `src/hooks/useThemeSync.ts` |
| SharedWorker | One shared chat connection for all tabs | `src/workers/chat.worker.ts`, `src/sync/socket.ts` |

Other files:

- `src/hooks/useAuthSync.ts`: logs out every tab at once
- `src/hooks/useReadSync.ts`: unread state
- `src/types.ts`: typed messages between tabs and the worker

Notes:

- A tab never receives its own BroadcastChannel message, and the `storage` event
  fires only in the *other* tabs.
- Login uses both BroadcastChannel and the `storage` event, so you will see two
  log entries for each login or logout. That is expected.

## Limitations

- Sync works between tabs of **one browser** only, not across devices or users.
- Login is fake: a name in `localStorage`. A real app must also end the session
  on the server.
- The chat "socket" is a timer inside the SharedWorker, standing in for a real
  WebSocket.
- The app must be served over http. Opening `index.html` directly from disk
  does not work.
- SharedWorker needs a recent Chrome, Edge or Firefox. Without it, chat is
  turned off and the rest still works.

## Debugging

- Chrome: open `chrome://inspect/#workers` to inspect the SharedWorker.
- After editing the worker, close **all** tabs of the app so the old worker stops.
- To start fresh, clear the site's local storage in DevTools (Application tab).
