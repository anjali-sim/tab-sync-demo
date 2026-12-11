import type { ChannelEvent } from '../types';

// CONCEPT 1: BroadcastChannel
// One instance per tab. A channel object never receives its own messages,
// so only the OTHER tabs react to what we post.
export const channel =
  'BroadcastChannel' in window ? new BroadcastChannel('teamchat') : null;

export function broadcast(event: ChannelEvent): void {
  channel?.postMessage(event);
}
