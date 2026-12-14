import { members } from "@pww/db";
import type { MemberRole } from "@pww/shared";
import { and, eq, isNull } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "../libs/db";

/**
 * Contexto do membro autenticado. Uma rota com `{ member: true }` recebe `member` (id, ref, role).
 *
 * TEMPORÁRIO (Fase 1): até ligarmos o Better Auth, em desenvolvimento o membro vem do cabeçalho
 * `X-Member-Id`. Fora de desenvolvimento responde sempre 401. Ver docs/decisions/0006.
 */
export const memberContext = new Elysia({ name: "member-context" }).macro({
  member: {
    async derive({ status, request: { headers } }) {
      const devMemberId = headers.get("x-member-id");
      if (process.env.NODE_ENV === "production" || !devMemberId) {
        return status(401, { error: { code: "UNAUTHENTICATED", message: "Sessão inválida" } });
      }
      const [row] = await db
        .select({ id: members.id, ref: members.ref, role: members.role, status: members.status })
        .from(members)
        .where(and(eq(members.id, devMemberId), isNull(members.deletedAt)))
        .limit(1);
      if (!row || row.status !== "active") {
        return status(401, { error: { code: "UNAUTHENTICATED", message: "Membro inválido" } });
      }
      return { member: { id: row.id, ref: row.ref, role: row.role as MemberRole } };
    },
  },
});
