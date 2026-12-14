/**
 * Armazenamento persistente (web): localStorage. No nativo é usado `expo-sqlite/kv-store`
 * (ver `storage.ts`). A API é a mesma para o resto da app.
 */
export const storage = {
  async get(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  async set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // sem armazenamento: vale só nesta sessão
    }
  },
  async remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignorar
    }
  },
};
