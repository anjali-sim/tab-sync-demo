import { useEffect, useRef } from "react";
import { channel } from "../sync/channel";
import type { ChannelEvent } from "../types";

// Subscribe to BroadcastChannel messages with automatic cleanup.
export function useChannel(handler: (event: ChannelEvent) => void) {
  // Always holds the latest handler, so we subscribe once and never use old state.
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    const bc = channel;
    if (!bc) return;
    const listener = (e: MessageEvent<ChannelEvent>) => ref.current(e.data);
    bc.addEventListener("message", listener);
    return () => bc.removeEventListener("message", listener);
  }, []);
}
