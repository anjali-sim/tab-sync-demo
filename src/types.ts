// The contract between tabs, and between tabs and the worker.
// Discriminated unions: TypeScript narrows the payload from `type`.
export type ChannelEvent =
  | { type: 'LOGIN'; user: string }
  | { type: 'LOGOUT' }
  | { type: 'READ'; lastRead: number };

export interface Message {
  id: number;
  author: string;
  text: string;
}

export type TabToWorker =
  | { type: 'HELLO' }
  | { type: 'BYE' }
  | { type: 'PONG' }
  | { type: 'START' }
  | { type: 'RESET' }
  | { type: 'SEND'; author: string; text: string };

export interface Snapshot {
  type: 'SNAPSHOT';
  messages: Message[];
  tabs: number;
}

export type WorkerToTab = Snapshot | { type: 'PING' };

export type Via = 'BroadcastChannel' | 'storage event' | 'SharedWorker';
export type Log = (via: Via, text: string) => void;

export interface LogEntry {
  id: number;
  via: Via;
  text: string;
  time: string;
}
