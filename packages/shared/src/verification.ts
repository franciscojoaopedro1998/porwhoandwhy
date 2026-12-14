import { z } from "zod";
import { Location } from "./discovery";

/**
 * Verificação de entidades (ADR 0012): o explorador regista no terreno um produtor ou um pequeno negócio,
 * com evidências e o consentimento do titular. Usado pelo Quick Capture offline (mobile) e, mais tarde,
 * pelo módulo `verification` da API.
 */

export const VERIFIABLE_ENTITY_KINDS = ["producer", "business"] as const;
export type VerifiableEntityKind = (typeof VERIFIABLE_ENTITY_KINDS)[number];

/** SHA-256 em hexadecimal minúsculo (regra do bairro 6: evidências com `sha256`). */
export const Sha256Hex = z.string().regex(/^[a-f0-9]{64}$/, "sha256 inválido");

export const EntityEvidence = z.object({
  clientId: z.string().uuid(),
  kind: z.literal("photo"),
  sha256: Sha256Hex,
  capturedAt: z.string().datetime({ offset: true }),
});
export type EntityEvidence = z.infer<typeof EntityEvidence>;

/** Regra do bairro 9: consentimento explícito do titular, com data. */
export const HolderConsent = z.object({
  given: z.literal(true),
  at: z.string().datetime({ offset: true }),
});
export type HolderConsent = z.infer<typeof HolderConsent>;

export const MAX_ENTITY_EVIDENCE = 6;

/** Rascunho: só o nome é obrigatório, para guardar em segundos e completar depois. */
export const EntityCaptureDraft = z.object({
  clientId: z.string().uuid(),
  kind: z.enum(VERIFIABLE_ENTITY_KINDS).optional(),
  name: z.string().trim().min(2).max(160),
  activity: z.string().trim().max(500).optional(),
  holderPhone: z.string().trim().max(30).optional(),
  location: Location.optional(),
  evidence: z.array(EntityEvidence).max(MAX_ENTITY_EVIDENCE).default([]),
  consent: HolderConsent.optional(),
  notes: z.string().trim().max(2000).optional(),
  observedAt: z.string().datetime({ offset: true }),
});
export type EntityCaptureDraft = z.infer<typeof EntityCaptureDraft>;

/**
 * Para registar (enviar para verificação): tipo, actividade, localização, pelo menos uma fotografia
 * e o consentimento do titular. Sem consentimento não há ficha.
 */
export const EntityCaptureRegister = EntityCaptureDraft.extend({
  kind: z.enum(VERIFIABLE_ENTITY_KINDS),
  activity: z.string().trim().min(2).max(500),
  location: Location,
  evidence: z.array(EntityEvidence).min(1).max(MAX_ENTITY_EVIDENCE),
  consent: HolderConsent,
});
export type EntityCaptureRegister = z.infer<typeof EntityCaptureRegister>;

/** O que falta para registar, por campo (para mostrar ao explorador sem jargão). */
export type EntityCaptureGap = "kind" | "activity" | "location" | "evidence" | "consent";

export function entityCaptureGaps(input: {
  kind?: VerifiableEntityKind | null;
  activity?: string | null;
  location?: { label: string } | null;
  evidenceCount: number;
  consent: boolean;
}): EntityCaptureGap[] {
  const gaps: EntityCaptureGap[] = [];
  if (!input.kind) gaps.push("kind");
  if (!input.activity || input.activity.trim().length < 2) gaps.push("activity");
  if (!input.location || input.location.label.trim().length === 0) gaps.push("location");
  if (input.evidenceCount < 1) gaps.push("evidence");
  if (!input.consent) gaps.push("consent");
  return gaps;
}
