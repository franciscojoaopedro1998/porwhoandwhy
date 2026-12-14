import { z } from "zod";
import { Location } from "./discovery";

/**
 * Verificação de entidades (ADR 0012): o explorador regista no terreno um produtor ou um pequeno negócio,
 * com evidências e o consentimento do titular. Usado pelo Quick Capture offline (mobile) e, mais tarde,
 * pelo módulo `verification` da API.
 */

export const VERIFIABLE_ENTITY_KINDS = ["producer", "business"] as const;
export type VerifiableEntityKind = (typeof VERIFIABLE_ENTITY_KINDS)[number];

/**
 * Categorias dentro de cada tipo, a partir da pesquisa do bairro (docs/research/2026-12-angola-bairro.md):
 * o camponês, a cooperativa, a cantina, o armazém, a banca do mercado, o transporte que falta ao escoamento…
 */
export const ENTITY_CATEGORIES = {
  producer: ["farming", "livestock", "fishing", "processing", "cooperative"],
  business: [
    "shop",
    "wholesale",
    "market_stall",
    "food",
    "services",
    "workshop",
    "transport",
    "street_vendor",
  ],
} as const satisfies Record<VerifiableEntityKind, readonly string[]>;
export type EntityCategory = (typeof ENTITY_CATEGORIES)[VerifiableEntityKind][number];
export const ALL_ENTITY_CATEGORIES = [
  ...ENTITY_CATEGORIES.producer,
  ...ENTITY_CATEGORIES.business,
] as const;

export function isCategoryOf(kind: VerifiableEntityKind, category: string): boolean {
  return (ENTITY_CATEGORIES[kind] as readonly string[]).includes(category);
}

/** O que trava o negócio ou o produtor (pesquisa: escoamento, intermediário, garantias para crédito). */
export const ENTITY_NEEDS = [
  "buyers",
  "transport",
  "credit",
  "storage",
  "suppliers",
  "customers",
  "equipment",
] as const;
/** Como recebe pagamentos (pesquisa: Multicaixa Express e Unitel Money dominam o móvel). */
export const PAYMENT_METHODS = [
  "cash",
  "multicaixa_express",
  "unitel_money",
  "bank_transfer",
] as const;
/** Grau de formalização: "pequenos negócios formais ou a formalizar" (ADR 0012). */
export const FORMALITY_LEVELS = ["none", "in_progress", "nif", "licensed"] as const;
/** Quem respondeu no terreno. O consentimento tem de ser do titular. */
export const RESPONDENT_ROLES = ["holder", "family", "worker"] as const;
/** Quem confirma no bairro (vizinhos e fornecedores confirmam que o negócio existe). */
export const WITNESS_RELATIONS = ["neighbour", "supplier", "customer", "community_leader"] as const;
export const MAX_WITNESSES = 3;

export const EntityDetails = z.object({
  products: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  /** Quantidade em texto livre: "2 t por mês", "30 caixas por semana". */
  quantity: z.string().trim().max(80).optional(),
  /** Meses de produção ou de maior venda (1–12). */
  season: z.array(z.number().int().min(1).max(12)).max(12).default([]),
  sinceYear: z.number().int().min(1950).max(2100).optional(),
  workers: z.number().int().min(0).max(100000).optional(),
  formality: z.enum(FORMALITY_LEVELS).optional(),
  payments: z.array(z.enum(PAYMENT_METHODS)).max(PAYMENT_METHODS.length).default([]),
  needs: z.array(z.enum(ENTITY_NEEDS)).max(ENTITY_NEEDS.length).default([]),
});
export type EntityDetails = z.infer<typeof EntityDetails>;

export const EntityWitness = z.object({
  name: z.string().trim().min(2).max(120),
  relation: z.enum(WITNESS_RELATIONS),
  phone: z.string().trim().max(30).optional(),
});
export type EntityWitness = z.infer<typeof EntityWitness>;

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
  category: z.enum(ALL_ENTITY_CATEGORIES).optional(),
  name: z.string().trim().min(2).max(160),
  activity: z.string().trim().max(500).optional(),
  holderPhone: z.string().trim().max(30).optional(),
  respondent: z.enum(RESPONDENT_ROLES).optional(),
  details: EntityDetails.optional(),
  witnesses: z.array(EntityWitness).max(MAX_WITNESSES).default([]),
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
  category: z.enum(ALL_ENTITY_CATEGORIES),
  activity: z.string().trim().min(2).max(500),
  location: Location,
  evidence: z.array(EntityEvidence).min(1).max(MAX_ENTITY_EVIDENCE),
  consent: HolderConsent,
}).refine((value) => isCategoryOf(value.kind, value.category), {
  path: ["category"],
  message: "categoria não pertence ao tipo",
});
export type EntityCaptureRegister = z.infer<typeof EntityCaptureRegister>;

/** O que falta para registar, por campo (para mostrar ao explorador sem jargão). */
export type EntityCaptureGap =
  | "kind"
  | "category"
  | "name"
  | "activity"
  | "location"
  | "evidence"
  | "consent";

export function entityCaptureGaps(input: {
  kind?: VerifiableEntityKind | null;
  category?: string | null;
  name?: string | null;
  activity?: string | null;
  location?: { label: string } | null;
  evidenceCount: number;
  consent: boolean;
}): EntityCaptureGap[] {
  const gaps: EntityCaptureGap[] = [];
  if (!input.kind) gaps.push("kind");
  else if (!input.category || !isCategoryOf(input.kind, input.category)) gaps.push("category");
  if (input.name !== undefined && (input.name ?? "").trim().length < 2) gaps.push("name");
  if (!input.activity || input.activity.trim().length < 2) gaps.push("activity");
  if (!input.location || input.location.label.trim().length === 0) gaps.push("location");
  if (input.evidenceCount < 1) gaps.push("evidence");
  if (!input.consent) gaps.push("consent");
  return gaps;
}
