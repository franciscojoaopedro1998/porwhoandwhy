import { drizzle } from "drizzle-orm/bun-sql";

// TODO: defineRelations(tables, ...) e passar em `relations` quando houver consultas relacionais.
export const createDb = (url: string) => drizzle({ connection: url });
export type Db = ReturnType<typeof createDb>;

export * from "./schemas";
export * from "./tables";
