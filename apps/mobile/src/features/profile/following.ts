import { useCallback, useEffect, useState } from "react";

import { storage } from "@/lib/storage";

/** Perfis que o membro segue (modo demonstração), guardados no dispositivo. */
const KEY = "pww.mobile.following.v1";
const listeners = new Set<() => void>();
let following: string[] = [];
let loaded = false;

const notify = () => {
  for (const listener of listeners) listener();
};

async function ensureLoaded() {
  if (loaded) return;
  const raw = await storage.get(KEY);
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    following = Array.isArray(parsed)
      ? parsed.filter((slug): slug is string => typeof slug === "string")
      : [];
  } catch {
    following = [];
  }
  loaded = true;
  notify();
}

export function useFollowing() {
  const [, rerender] = useState(0);

  useEffect(() => {
    const listener = () => rerender((n) => n + 1);
    listeners.add(listener);
    void ensureLoaded();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const toggle = useCallback((slug: string) => {
    following = following.includes(slug)
      ? following.filter((item) => item !== slug)
      : [...following, slug];
    void storage.set(KEY, JSON.stringify(following));
    notify();
  }, []);

  return { following, toggle };
}
