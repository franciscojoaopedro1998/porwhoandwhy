import { auditLog } from "@pww/db";
import { db } from "./db";

/** Escritas de negócio → core.audit_log (quem, quando, antes/depois). */
export async function recordAudit(entry: {
  actorId?: string;
  action: string;
  entity: string;
  entityId?: string;
  before?: unknown;
  after?: unknown;
}) {
  await db.insert(auditLog).values(entry);
}
