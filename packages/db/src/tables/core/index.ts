import { bigint, index, jsonb, text, uuid } from "drizzle-orm/pg-core";
import { createdAt, pk } from "../../columns";
import { coreSchema } from "../../schemas";

/** Registo de operações sensíveis (princípios de segurança, secção 19). */
export const auditLog = coreSchema.table(
  "audit_log",
  {
    id: pk(),
    actorId: uuid("actor_id"), // membro que executou (null = sistema)
    action: text("action").notNull(), // create | update | delete | transition | ...
    entity: text("entity").notNull(),
    entityId: uuid("entity_id"),
    before: jsonb("before"),
    after: jsonb("after"),
    requestId: text("request_id"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_entity_idx").on(t.entity, t.entityId)],
);

/**
 * Contadores para referências públicas legíveis (PWW-ANG-000128, PWW-DISC-00128).
 * Incremento atómico: `insert ... on conflict do update set value = value + 1 returning value`.
 */
export const counters = coreSchema.table("counters", {
  key: text("key").primaryKey(), // ex.: "member:ANG", "discovery"
  value: bigint("value", { mode: "number" }).notNull().default(0),
});
