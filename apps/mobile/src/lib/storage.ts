import Storage from "expo-sqlite/kv-store";

/** Armazenamento persistente (nativo): SQLite key-value, sem limite prático de tamanho. */
export const storage = {
  get(key: string) {
    return Storage.getItemAsync(key);
  },
  async set(key: string, value: string) {
    await Storage.setItemAsync(key, value);
  },
  async remove(key: string) {
    await Storage.removeItemAsync(key);
  },
};
