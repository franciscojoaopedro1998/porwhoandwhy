import { useSyncExternalStore } from "react";

/**
 * Estado pequeno guardado no browser e partilhado entre componentes (modo demonstração).
 * No servidor devolve sempre `initial` (SSR); no browser lê o localStorage.
 */
export function createLocalStore<T>(key: string, initial: T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;

  const read = (): T => {
    if (cache !== undefined) return cache;
    try {
      const raw = localStorage.getItem(key);
      cache = raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      cache = initial;
    }
    return cache;
  };

  const set = (next: T | ((prev: T) => T)) => {
    cache = typeof next === "function" ? (next as (prev: T) => T)(read()) : next;
    try {
      if (cache === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(cache));
    } catch {
      // sem armazenamento: vale só nesta sessão
    }
    for (const listener of listeners) listener();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  return { read, set, subscribe, initial };
}

export type LocalStore<T> = ReturnType<typeof createLocalStore<T>>;

/** Lê um store local e re-renderiza quando muda. */
export function useLocalStore<T>(store: LocalStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.read, () => store.initial);
}
