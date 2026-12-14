import { z } from "zod";

/** Categorias (secção 7). Configuráveis na BD: nem todas precisam de estar activas no dia 1. */
export const DISCOVERY_CATEGORIES = [
  "market_research",
  "business_opportunities",
  "qualified_leads",
  "suppliers_producers",
  "mapping_inventory",
  "resources_discovery",
  "social_research",
  "field_intelligence",
  "investment_opportunities",
  "problems_needs",
  "tourism_hospitality",
  "innovation_technology",
] as const;
export type DiscoveryCategory = (typeof DISCOVERY_CATEGORIES)[number];

/**
 * Estados (Proof of Discovery + Quick Capture). Independentes do preenchimento do formulário:
 * um rascunho pode estar incompleto; uma descoberta registada pode ainda não ter evidências.
 */
export const DISCOVERY_STATUSES = [
  "draft",
  "registered",
  "evidence_provided",
  "under_review",
  "verified",
  "buyer_confirmed",
  "needs_update",
  "rejected",
] as const;
export type DiscoveryStatus = (typeof DISCOVERY_STATUSES)[number];

/** Transições permitidas. Tudo o resto é recusado pelo serviço. */
export const DISCOVERY_TRANSITIONS: Record<DiscoveryStatus, readonly DiscoveryStatus[]> = {
  draft: ["registered"],
  registered: ["evidence_provided", "under_review", "needs_update", "rejected"],
  evidence_provided: ["under_review", "needs_update", "rejected"],
  under_review: ["verified", "needs_update", "rejected"],
  verified: ["buyer_confirmed", "needs_update"],
  buyer_confirmed: [],
  needs_update: ["registered", "evidence_provided"],
  rejected: [],
};

export const canTransition = (from: DiscoveryStatus, to: DiscoveryStatus) =>
  DISCOVERY_TRANSITIONS[from].includes(to);

/** Estados que só a equipa de operações pode aplicar (a validação nunca é automática). */
export const REVIEW_ONLY_STATUSES: readonly DiscoveryStatus[] = [
  "under_review",
  "verified",
  "buyer_confirmed",
  "needs_update",
  "rejected",
];

export const EVIDENCE_KINDS = ["photo", "video", "document", "audio", "note", "link"] as const;
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number];

export const Location = z.object({
  label: z.string().trim().min(1).max(200),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});
export type Location = z.infer<typeof Location>;

/**
 * Quick Capture — passo 1 ("Capturar"): só o essencial. O título é o único campo obrigatório para
 * guardar um rascunho; `clientId` (UUID gerado no dispositivo) torna a sincronização offline idempotente.
 */
export const DiscoveryQuickCapture = z.object({
  clientId: z.string().uuid(),
  title: z.string().trim().min(3).max(160),
  category: z.enum(DISCOVERY_CATEGORIES).optional(),
  summary: z.string().trim().max(1000).optional(),
  location: Location.optional(),
  observedAt: z.string().datetime({ offset: true }).optional(),
});
export type DiscoveryQuickCapture = z.infer<typeof DiscoveryQuickCapture>;

/** Passo 2 ("Enriquecer"): detalhes, fontes e método de recolha. `null` limpa o campo. */
export const DiscoveryEnrich = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  category: z.enum(DISCOVERY_CATEGORIES).nullable().optional(),
  summary: z.string().trim().max(1000).nullable().optional(),
  description: z.string().trim().max(10_000).nullable().optional(),
  location: Location.nullable().optional(),
  observedAt: z.string().datetime({ offset: true }).nullable().optional(),
  sources: z.array(z.string().trim().min(1).max(500)).max(20).optional(),
  collectionMethod: z.string().trim().max(500).nullable().optional(),
});
export type DiscoveryEnrich = z.infer<typeof DiscoveryEnrich>;

/** Para registar (sair de rascunho) é preciso categoria e descrição breve. */
export const DiscoverySubmitRequirements = z.object({
  title: z.string().min(3),
  category: z.enum(DISCOVERY_CATEGORIES),
  summary: z.string().min(1),
});

const DISCOVERY_REF = /^PWW-DISC-(\d{5,})$/;
export const formatDiscoveryRef = (sequence: number) =>
  `PWW-DISC-${String(sequence).padStart(5, "0")}`;
export const isDiscoveryRef = (ref: string) => DISCOVERY_REF.test(ref);
