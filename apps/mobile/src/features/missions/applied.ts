import { useCallback, useEffect, useState } from "react";

import { storage } from "@/lib/storage";

/** Candidaturas a missões (modo demonstração), persistidas no dispositivo. */
const KEY = "pww.mobile.applied.v1";
const listeners = new Set<() => void>();
let applied: string[] = [];
let loaded = false;

const notify = () => {
  for (const listener of listeners) listener();
};

async function ensureLoaded() {
  if (loaded) return;
  const raw = await storage.get(KEY);
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    applied = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    applied = [];
  }
  loaded = true;
  notify();
}

export function useAppliedMissions() {
  const [, rerender] = useState(0);

  useEffect(() => {
    const listener = () => rerender((n) => n + 1);
    listeners.add(listener);
    void ensureLoaded();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const apply = useCallback((id: string) => {
    if (applied.includes(id)) return;
    applied = [...applied, id];
    void storage.set(KEY, JSON.stringify(applied));
    notify();
  }, []);

  return { applied, apply };
}
