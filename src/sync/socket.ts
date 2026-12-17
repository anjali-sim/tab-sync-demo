import type { Snapshot, TabToWorker, WorkerToTab } from '../types';

// CONCEPT 3: SharedWorker (client side)
// Every tab connects to the SAME worker instance through its own port.
export const isSharedWorkerSupported = 'SharedWorker' in window;

type Listener = (snapshot: Snapshot) => void;

const listeners = new Set<Listener>();
let port: MessagePort | null = null;
let latest: Snapshot | null = null; // last snapshot, so late subscribers get current state

if (isSharedWorkerSupported) {
  const worker = new SharedWorker(
    new URL('../workers/chat.worker.ts', import.meta.url),
    { type: 'module', name: 'teamchat-socket' }
  );
  port = worker.port;
  port.onmessage = ({ data }: MessageEvent<WorkerToTab>) => {
    // Answer pings so the worker knows this tab is still open.
    if (data.type === 'PING') return sendToWorker({ type: 'PONG' });
    latest = data;
    listeners.forEach((fn) => fn(data));
  };
  sendToWorker({ type: 'HELLO' });

  // Tell the worker when this tab goes away, and come back after bfcache restore.
  window.addEventListener('pagehide', () => sendToWorker({ type: 'BYE' }));
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) sendToWorker({ type: 'HELLO' });
  });
}

// Listen for snapshots. Returns a function that stops listening.
export function subscribe(fn: Listener) {
  listeners.add(fn);
  if (latest) fn(latest);
  return () => {
    listeners.delete(fn);
  };
}

// Does nothing if SharedWorker is not supported.
export function sendToWorker(message: TabToWorker): void {
  port?.postMessage(message);
}
