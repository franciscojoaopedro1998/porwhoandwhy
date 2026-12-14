import { counters } from "@pww/db";
import { formatDiscoveryRef, formatMemberRef } from "@pww/shared";
import { sql } from "drizzle-orm";
import { db } from "./db";

/** Incremento atómico de um contador (core.counters). */
async function next(key: string): Promise<number> {
  const [row] = await db
    .insert(counters)
    .values({ key, value: 1 })
    .onConflictDoUpdate({ target: counters.key, set: { value: sql`${counters.value} + 1` } })
    .returning({ value: counters.value });
  if (!row) throw new Error(`Falha ao incrementar o contador ${key}`);
  return row.value;
}

export const nextMemberRef = async (country: string) =>
  formatMemberRef(country, await next(`member:${country}`));

export const nextDiscoveryRef = async () => formatDiscoveryRef(await next("discovery"));
