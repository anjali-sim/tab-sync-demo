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

const nextId = () => (lastId = Math.max(Date.now(), lastId + 1));

function publish() {
  const snapshot: Snapshot = { type: 'SNAPSHOT', messages, tabs: ports.size };
  ports.forEach((_, p) => p.postMessage(snapshot));
}

function addMessage(author: string, text: string) {
  messages = [...messages, { id: nextId(), author, text }].slice(-30);
  publish();
}

function startSocket() {
  if (timer) return;
  let i = messages.length;
  timer = setInterval(() => {
    if (ports.size) addMessage(...BOT_LINES[i++ % BOT_LINES.length]);
  }, 8000);
}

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

self.onconnect = (event) => {
  const port = event.ports[0];
  port.onmessage = ({ data }: MessageEvent<TabToWorker>) => {
    if (data.type === 'BYE') {
      ports.delete(port);
      return publish();
    }
    const isNew = !ports.has(port);
    ports.set(port, Date.now());
    if (isNew || data.type === 'HELLO') publish();

    if (data.type === 'START') startSocket();
    if (data.type === 'RESET') resetSocket();
    if (data.type === 'SEND') addMessage(data.author, data.text);
  };
};
