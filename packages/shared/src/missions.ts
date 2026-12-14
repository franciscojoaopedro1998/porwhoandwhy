import { z } from "zod";
import { DISCOVERY_CATEGORIES } from "./discovery";
import { answerErrors, type FormAnswer, FormQuestion, forbiddenContent } from "./forms";

/**
 * Missões das empresas (ADR 0014): uma organização encomenda trabalho de campo ou remoto, paga à plataforma
 * antes de publicar, e cada vaga aceite vira uma correspondência (dossiê de trabalho) que a empresa acompanha.
 */

export const MISSION_PLATFORM_FEE = 0.15;
export const MISSION_AUDIENCES = ["explorers", "organizations", "both"] as const;
export type MissionAudience = (typeof MISSION_AUDIENCES)[number];

/** Mínimo que cada vaga recebe (a confirmar com a operação, ver ADR 0014). */
export const MISSION_MIN_PER_SLOT: Record<MissionAudience, number> = {
  explorers: 2_000,
  organizations: 10_000,
  both: 2_000,
};
export const MISSION_MAX_SLOTS = 200;
export const MISSION_MIN_DAYS = 1;
export const MISSION_MAX_DAYS = 180;
export const MISSION_MAX_DELIVERABLES = 20;
export const MISSION_MAX_REQUIREMENTS = 10;
export const MISSION_REVIEW_HOURS = 72;

export const PAYMENT_MODES = ["total", "per_slot"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

/** O que cada vaga recebe a partir do orçamento total (já sem a taxa de 15%). */
export function missionPayout(total: number, slots: number) {
  const budget = Math.max(0, Math.floor(total));
  const people = Math.max(0, Math.floor(slots));
  const fee = Math.round(budget * MISSION_PLATFORM_FEE);
  const forPeople = budget - fee;
  const perSlot = people > 0 ? Math.floor(forPeople / people) : 0;
  return { total: budget, fee, forPeople, perSlot, leftover: forPeople - perSlot * people };
}

/** Orçamento mínimo para pagar X Kz a cada uma de N vagas (o inverso de missionPayout). */
export function missionBudgetFor(slots: number, perSlot: number) {
  const people = Math.max(0, Math.floor(slots));
  const each = Math.max(0, Math.floor(perSlot));
  if (people === 0 || each === 0) return 0;
  let total = Math.ceil((people * each) / (1 - MISSION_PLATFORM_FEE));
  while (missionPayout(total, people).perSlot < each) total += 1;
  while (total > 1 && missionPayout(total - 1, people).perSlot >= each) total -= 1;
  return total;
}

const DAY = 86_400_000;
/** Datas de calendário (AAAA-MM-DD), sem horas: o prazo é o fim do dia em Luanda. */
export const CalendarDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "data inválida");

export function missionDays(startsOn: string, endsOn: string) {
  const start = Date.parse(`${startsOn}T00:00:00Z`);
  const end = Date.parse(`${endsOn}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.round((end - start) / DAY) + 1;
}

export function addDays(date: string, days: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
}

/** Data de hoje em Luanda (UTC+1). */
export function todayInLuanda(now = Date.now()) {
  return new Date(now + 3_600_000).toISOString().slice(0, 10);
}

export const MissionDraft = z.object({
  id: z.string().min(1),
  title: z.string().trim().max(160).default(""),
  objective: z.string().trim().max(2000).default(""),
  category: z.enum(DISCOVERY_CATEGORIES).default("market_research"),
  fieldwork: z.boolean().default(true),
  region: z.string().trim().max(80).default(""),
  audience: z.enum(MISSION_AUDIENCES).default("explorers"),
  slots: z.number().int().min(1).max(MISSION_MAX_SLOTS).default(10),
  requirements: z
    .array(z.string().trim().min(2).max(160))
    .max(MISSION_MAX_REQUIREMENTS)
    .default([]),
  deliverables: z.array(FormQuestion).max(MISSION_MAX_DELIVERABLES).default([]),
  startsOn: CalendarDate,
  endsOn: CalendarDate,
  paymentMode: z.enum(PAYMENT_MODES).default("total"),
  budget: z.number().int().min(0).default(0),
});
export type MissionDraft = z.infer<typeof MissionDraft>;

export type MissionIssue =
  | "title"
  | "objective"
  | "region"
  | "deliverables"
  | "start_past"
  | "end_before_start"
  | "too_long"
  | "per_slot_min"
  | "forbidden";

/** O que falta para publicar (vazio = pode pagar e publicar). */
export function missionIssues(draft: MissionDraft, today = todayInLuanda()): MissionIssue[] {
  const issues: MissionIssue[] = [];
  if (draft.title.trim().length < 5) issues.push("title");
  if (draft.objective.trim().length < 20) issues.push("objective");
  if (draft.fieldwork && draft.region.trim().length < 2) issues.push("region");
  if (draft.deliverables.length === 0) issues.push("deliverables");
  if (draft.startsOn < today) issues.push("start_past");
  const days = missionDays(draft.startsOn, draft.endsOn);
  if (days < MISSION_MIN_DAYS) issues.push("end_before_start");
  else if (days > MISSION_MAX_DAYS) issues.push("too_long");
  if (missionPayout(draft.budget, draft.slots).perSlot < MISSION_MIN_PER_SLOT[draft.audience]) {
    issues.push("per_slot_min");
  }
  const texts = [
    draft.title,
    draft.objective,
    ...draft.requirements,
    ...draft.deliverables.flatMap((q) => [q.title, q.help ?? "", ...q.options]),
  ];
  if (forbiddenContent(texts)) issues.push("forbidden");
  return issues;
}

/** Estados de uma correspondência (uma por vaga aceite). */
export const ASSIGNMENT_STATUSES = [
  "in_progress",
  "submitted",
  "changes_requested",
  "approved",
] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export const ASSIGNMENT_TRANSITIONS: Record<AssignmentStatus, readonly AssignmentStatus[]> = {
  in_progress: ["submitted"],
  submitted: ["approved", "changes_requested"],
  changes_requested: ["submitted"],
  approved: [],
};

export function canAssignmentTransition(from: AssignmentStatus, to: AssignmentStatus) {
  return ASSIGNMENT_TRANSITIONS[from].includes(to);
}

/** Quanto das entregas obrigatórias já está preenchido (0 a 1). */
export function assignmentProgress(
  deliverables: FormQuestion[],
  answers: Record<string, FormAnswer>,
) {
  const required = deliverables.filter((q) => q.required);
  if (required.length === 0) return deliverables.length === 0 ? 1 : 0;
  const errors = answerErrors(required, answers);
  return (required.length - Object.keys(errors).length) / required.length;
}

/** Pode aceitar se está publicada, dentro do prazo, com vagas, e o público inclui este tipo de conta. */
export function canAcceptMission(input: {
  status: "draft" | "published" | "closed";
  audience: MissionAudience;
  accountType: "person" | "organization";
  endsOn: string;
  slots: number;
  taken: number;
  today?: string;
}): "ok" | "closed" | "full" | "audience" | "expired" {
  if (input.status !== "published") return "closed";
  if ((input.today ?? todayInLuanda()) > input.endsOn) return "expired";
  if (input.taken >= input.slots) return "full";
  const wanted = input.accountType === "organization" ? "organizations" : "explorers";
  if (input.audience !== "both" && input.audience !== wanted) return "audience";
  return "ok";
}
