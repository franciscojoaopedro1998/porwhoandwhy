import {
  canTransition,
  type DiscoveryEnrich,
  type DiscoveryQuickCapture,
  DiscoverySubmitRequirements,
  type MemberRole,
  provinceOf,
  publicationSlug,
  REVIEW_ONLY_STATUSES,
} from "@pww/shared";
import { recordAudit } from "../../libs/audit";
import { nextDiscoveryRef } from "../../libs/refs";
import { AppError } from "../../plugins/error";
import type { DiscoveryListQuery, DiscoveryTransition } from "./discoveries.model";
import { discoveriesRepo } from "./discoveries.repo";

type Actor = { id: string; role: MemberRole };

const notFound = () => new AppError("DISCOVERY_NOT_FOUND", 404, "Descoberta não encontrada");

// Serviço: regras de negócio. Sem contexto HTTP.
export const discoveriesService = {
  async listMine(actor: Actor, query: DiscoveryListQuery) {
    const rows = await discoveriesRepo.listByAuthor(actor.id, query);
    const last = rows.at(-1);
    return { data: rows, nextCursor: rows.length === query.limit && last ? last.id : null };
  },

  /** Só o autor e a equipa de operações vêem descobertas não publicadas. Outros → 404. */
  async get(actor: Actor, id: string) {
    const row = await discoveriesRepo.findById(id);
    if (!row) throw notFound();
    if (row.authorId !== actor.id && actor.role !== "operations") throw notFound();
    return row;
  },

  /**
   * Quick Capture — passo 1. Idempotente por `clientId`: o mobile pode reenviar o mesmo rascunho
   * depois de uma falha de rede sem criar duplicados.
   */
  async capture(actor: Actor, data: DiscoveryQuickCapture) {
    const existing = await discoveriesRepo.findByClientId(actor.id, data.clientId);
    if (existing) return existing;
    const row = await discoveriesRepo.insertDraft(actor.id, data);
    if (!row) throw new AppError("DISCOVERY_CREATE_FAILED", 500, "Falha ao guardar a descoberta");
    await recordAudit({
      actorId: actor.id,
      action: "create",
      entity: "discovery",
      entityId: row.id,
      after: row,
    });
    return row;
  },

  /** Passo 2 — enriquecer. Só o autor, e só enquanto não está em análise ou finalizada. */
  async enrich(actor: Actor, id: string, data: DiscoveryEnrich) {
    const before = await this.get(actor, id);
    if (before.authorId !== actor.id) throw notFound();
    if (!["draft", "registered", "evidence_provided", "needs_update"].includes(before.status)) {
      throw new AppError(
        "DISCOVERY_LOCKED",
        409,
        "A descoberta não pode ser alterada neste estado",
      );
    }
    const row = await discoveriesRepo.update(id, data);
    if (!row) throw notFound();
    await recordAudit({
      actorId: actor.id,
      action: "update",
      entity: "discovery",
      entityId: id,
      before,
      after: row,
    });
    return row;
  },

  /** Rascunho → registada. Atribui a referência pública PWW-DISC-xxxxx. */
  async submit(actor: Actor, id: string) {
    const current = await this.get(actor, id);
    if (current.authorId !== actor.id) throw notFound();
    if (!canTransition(current.status, "registered")) {
      throw new AppError("INVALID_TRANSITION", 409, "A descoberta já foi submetida");
    }
    const check = DiscoverySubmitRequirements.safeParse(current);
    if (!check.success) {
      throw new AppError("DISCOVERY_INCOMPLETE", 422, "Faltam categoria ou descrição breve", {
        missing: check.error.issues.map((i) => i.path.join(".")),
      });
    }
    const ref = current.ref ?? (await nextDiscoveryRef());
    // URL pública estável (SEO): título + número da referência; província normalizada para as páginas por região.
    const slug = current.slug ?? publicationSlug(current.title, ref);
    const province = current.locationLabel ? provinceOf(current.locationLabel) : undefined;
    const row = await discoveriesRepo.setStatus(id, current.status, "registered", actor.id, {
      ref,
      slug,
      province,
      submittedAt: new Date(),
    });
    if (!row) throw new AppError("CONFLICT", 409, "O estado mudou entretanto; tente de novo");
    await recordAudit({
      actorId: actor.id,
      action: "transition",
      entity: "discovery",
      entityId: id,
      before: { status: current.status },
      after: { status: "registered", ref },
    });
    return row;
  },

  /** Transições de revisão: só operações. A validação nunca é automática (nem pela IA). */
  async transition(actor: Actor, id: string, input: DiscoveryTransition) {
    const current = await this.get(actor, id);
    if (REVIEW_ONLY_STATUSES.includes(input.to) && actor.role !== "operations") {
      throw new AppError("FORBIDDEN", 403, "Só a equipa de operações pode rever descobertas");
    }
    if (!canTransition(current.status, input.to)) {
      throw new AppError(
        "INVALID_TRANSITION",
        409,
        `Transição inválida: ${current.status} → ${input.to}`,
      );
    }
    const row = await discoveriesRepo.setStatus(id, current.status, input.to, actor.id, {
      note: input.note,
    });
    if (!row) throw new AppError("CONFLICT", 409, "O estado mudou entretanto; tente de novo");
    await recordAudit({
      actorId: actor.id,
      action: "transition",
      entity: "discovery",
      entityId: id,
      before: { status: current.status },
      after: { status: input.to, note: input.note },
    });
    return row;
  },

  async history(actor: Actor, id: string) {
    await this.get(actor, id);
    return discoveriesRepo.history(id);
  },
};
