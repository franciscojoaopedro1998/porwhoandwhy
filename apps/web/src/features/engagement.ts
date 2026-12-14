import { createLocalStore, useLocalStore } from "./local-store";
import { useSession } from "./session";

// Interacções do feed (modo demonstração): desbloqueios pagos, guardados, interesses e quem segues.
const unlocks = createLocalStore<string[]>("pww-demo-unlocks-v1", []);
const saved = createLocalStore<string[]>("pww-demo-saved-v1", []);
const interests = createLocalStore<string[]>("pww-demo-interests-v1", []);
const following = createLocalStore<string[]>("pww-demo-following-v1", []);

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

/** Acesso aos dados completos: desbloqueio individual ou Plano Business. */
export function useAccess(id: string) {
  const session = useSession();
  const list = useLocalStore(unlocks);
  return {
    unlocked: Boolean(session) && (session?.plan === "business" || list.includes(id)),
    viaPlan: session?.plan === "business",
  };
}
export const unlock = (id: string) =>
  unlocks.set((prev) => (prev.includes(id) ? prev : [...prev, id]));

export const useSaved = () => useLocalStore(saved);
export const toggleSaved = (id: string) => saved.set((prev) => toggle(prev, id));

export const useInterests = () => useLocalStore(interests);
export const toggleInterest = (id: string) => interests.set((prev) => toggle(prev, id));

export const useFollowing = () => useLocalStore(following);
export const toggleFollowing = (id: string) => following.set((prev) => toggle(prev, id));
