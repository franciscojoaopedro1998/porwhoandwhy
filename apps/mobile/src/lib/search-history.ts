import { useCallback, useEffect, useState } from "react";

import { storage } from "@/lib/storage";

/** Pesquisas feitas no Descobrir, guardadas no dispositivo (as 20 mais recentes, sem repetidas). */
const KEY = "pww.mobile.search-history.v1";
const MAX = 20;

export type SearchEntry = { query: string; category: string; at: string };

const listeners = new Set<() => void>();
let entries: SearchEntry[] = [];
let loaded = false;

const notify = () => {
  for (const listener of listeners) listener();
};

async function ensureLoaded() {
  if (loaded) return;
  try {
    const parsed: unknown = JSON.parse((await storage.get(KEY)) ?? "[]");
    entries = Array.isArray(parsed)
      ? parsed.filter(
          (item): item is SearchEntry =>
            !!item && typeof item.query === "string" && typeof item.at === "string",
        )
      : [];
  } catch {
    entries = [];
  }
  loaded = true;
  notify();
}

function persist() {
  void storage.set(KEY, JSON.stringify(entries));
  notify();
}

export async function recordSearch(query: string, category: string) {
  const value = query.trim();
  if (value.length < 2) return;
  await ensureLoaded();
  entries = [
    { query: value, category, at: new Date().toISOString() },
    ...entries.filter((item) => item.query.toLowerCase() !== value.toLowerCase()),
  ].slice(0, MAX);
  persist();
}

export function useSearchHistory() {
  const [, rerender] = useState(0);
  useEffect(() => {
    const listener = () => rerender((n) => n + 1);
    listeners.add(listener);
    void ensureLoaded();
    return () => {
      listeners.delete(listener);
    };
  }, []);
  const clear = useCallback(() => {
    entries = [];
    persist();
  }, []);
  const remove = useCallback((query: string) => {
    entries = entries.filter((item) => item.query !== query);
    persist();
  }, []);
  return { entries, clear, remove };
}
