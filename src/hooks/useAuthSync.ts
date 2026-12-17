import { useCallback, useEffect, useState } from "react";
import { KEYS } from "../sync/storage";
import { broadcast } from "../sync/channel";
import { sendToWorker } from "../sync/socket";
import { useChannel } from "./useChannel";
import { useStorageEvent } from "./useStorageEvent";
import type { Log } from "../types";

const readUser = () => localStorage.getItem(KEYS.user);

// Keeps login state the same in every tab.
// `listening` is the "Sync" checkbox: when false, this tab ignores the others.
export function useAuthSync(listening: boolean, log: Log) {
  const [user, setUser] = useState(readUser);

  // Save, update this tab, then tell the other tabs.
  // This tab never receives its own broadcast, so it must call setUser itself.
  const login = (name: string) => {
    localStorage.setItem(KEYS.user, name);
    setUser(name);
    broadcast({ type: "LOGIN", user: name });
  };

  // Same steps as login, plus RESET so the worker clears the chat.
  const logout = () => {
    localStorage.removeItem(KEYS.user);
    localStorage.removeItem(KEYS.lastRead);
    setUser(null);
    broadcast({ type: "LOGOUT" });
    sendToWorker({ type: "RESET" });
  };

  // Primary path: BroadcastChannel
  useChannel((event) => {
    if (!listening) return;
    if (event.type === "LOGIN") {
      setUser(event.user);
      log("BroadcastChannel", `${event.user} logged in`);
    }
    if (event.type === "LOGOUT") {
      setUser(null);
      log("BroadcastChannel", "Logged out");
    }
  });

  // Fallback path: storage event (also works without BroadcastChannel)
  useStorageEvent(KEYS.user, (value) => {
    if (!listening) return;
    setUser(value);
    log(
      "storage event",
      value ? `Session set for ${value}` : "Session removed",
    );
  });

  // Safety net: re-check when a tab wakes up, or when sync is switched back on.
  const recheck = useCallback(() => {
    if (listening) setUser(readUser());
  }, [listening]);

  // Runs recheck on mount, when `listening` changes, and when the tab is hidden or shown.
  useEffect(() => {
    recheck();
    document.addEventListener("visibilitychange", recheck);
    return () => document.removeEventListener("visibilitychange", recheck);
  }, [recheck]);

  return { user, login, logout };
}
