import { useCallback, useEffect, useState } from "react";

import { storage } from "@/lib/storage";

/** Estado de leitura das notificações (modo demonstração), partilhado entre ecrãs. */
const KEY = "pww.mobile.notifications-read.v1";
const listeners = new Set<() => void>();
let read: string[] = [];
let loaded = false;

const notify = () => {
  for (const listener of listeners) listener();
};

async function ensureLoaded() {
  if (loaded) return;
  const raw = await storage.get(KEY);
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    read = Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    read = [];
  }
  loaded = true;
  notify();
}

export function useNotificationReadState() {
  const [, rerender] = useState(0);

  useEffect(() => {
    const listener = () => rerender((n) => n + 1);
    listeners.add(listener);
    void ensureLoaded();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const markRead = useCallback((ids: string[]) => {
    const next = Array.from(new Set([...read, ...ids]));
    if (next.length === read.length) return;
    read = next;
    void storage.set(KEY, JSON.stringify(read));
    notify();
  }, []);

  return { read, markRead };
}
