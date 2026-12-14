import { useSyncExternalStore } from "react";

// Candidaturas a missões (modo demonstração): guardadas no browser, partilhadas entre ecrãs.
const KEY = "pww-demo-applied-v1";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

const read = (): string[] => {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    cache = [];
  }
  return cache;
};

const EMPTY: string[] = [];

export function useAppliedMissions() {
  const applied = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => EMPTY,
  );
  const apply = (id: string) => {
    cache = [...read(), id];
    try {
      localStorage.setItem(KEY, JSON.stringify(cache));
    } catch {
      // sessão apenas
    }
    for (const listener of listeners) listener();
  };
  return { applied, apply };
}
