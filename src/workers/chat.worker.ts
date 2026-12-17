/// <reference lib="webworker" />
import type { Message, Snapshot, TabToWorker } from '../types';

declare const self: SharedWorkerGlobalScope;

// CONCEPT 3: SharedWorker (worker side)
// Plays the role of the ONE WebSocket connection shared by all tabs.
const ports = new Map<MessagePort, number>(); // port -> last time we heard from it
let messages: Message[] = [];
let timer: ReturnType<typeof setInterval> | undefined;
let lastId = 0;

const BOT_LINES: [author: string, text: string][] = [
  ['Priya', 'Standup in 5 minutes'],
  ['Rahul', 'PR is ready for review'],
  ['Sneha', 'Deployed the fix to staging'],
  ['Arjun', 'Can someone check the build?'],
  ['Meera', 'Lunch plans today?'],
];

// Time-based ids that always increase, even for two messages in the same millisecond.
const nextId = () => (lastId = Math.max(Date.now(), lastId + 1));

// Send the same full state to every connected tab.
function publish() {
  const snapshot: Snapshot = { type: 'SNAPSHOT', messages, tabs: ports.size };
  ports.forEach((_, p) => p.postMessage(snapshot));
}

// Add a message (keeping the last 30) and send it to all tabs.
function addMessage(author: string, text: string) {
  messages = [...messages, { id: nextId(), author, text }].slice(-30);
  publish();
}

// Start the fake socket: one bot message every 8 seconds. Does nothing if already running.
function startSocket() {
  if (timer) return;
  let i = messages.length;
  timer = setInterval(() => {
    if (ports.size) addMessage(...BOT_LINES[i++ % BOT_LINES.length]);
  }, 8000);
}

// On logout: stop the bot messages and clear the chat.
function resetSocket() {
  clearInterval(timer);
  timer = undefined;
  messages = [];
  publish();
}

// There is no "disconnect" event, so ping tabs and drop the silent ones.
setInterval(() => {
  const now = Date.now();
  let changed = false;
  ports.forEach((seen, p) => {
    if (now - seen > 10000) {
      ports.delete(p);
      changed = true;
    } else {
      p.postMessage({ type: 'PING' });
    }
  });
  if (changed) publish();
}, 3000);

// Runs once for each tab that connects. Each tab gets its own port.
self.onconnect = (event) => {
  const port = event.ports[0];
  port.onmessage = ({ data }: MessageEvent<TabToWorker>) => {
    if (data.type === 'BYE') {
      ports.delete(port);
      return publish();
    }
    // Any message proves the tab is alive, so update its last-seen time.
    const isNew = !ports.has(port);
    ports.set(port, Date.now());
    if (isNew || data.type === 'HELLO') publish();

    if (data.type === 'START') startSocket();
    if (data.type === 'RESET') resetSocket();
    if (data.type === 'SEND') addMessage(data.author, data.text);
  };
};
