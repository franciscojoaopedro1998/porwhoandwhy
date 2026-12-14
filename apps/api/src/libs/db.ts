import { createDb, type Db } from "@pww/db";

// Ligação preguiçosa: importar este ficheiro (testes) não abre ligações.
let current: Db = createDb(process.env.DATABASE_URL ?? "postgres://pww:pww@localhost:5432/pww");

/** `db` delega sempre na instância actual; nos testes `useDb()` troca-a por outra. */
export const db: Db = new Proxy({} as Db, {
  get: (_t, prop) => {
    const value = Reflect.get(current as object, prop);
    return typeof value === "function" ? value.bind(current) : value;
  },
});

/** Só para testes: usa outra instância de base de dados. */
export function useDb(instance: unknown) {
  current = instance as Db;
}
