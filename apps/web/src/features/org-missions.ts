import {
  type AssignmentStatus,
  addDays,
  canAssignmentTransition,
  type FormAnswer,
  type FormQuestion,
  MISSION_REVIEW_HOURS,
  type MissionDraft,
  missionPayout,
  todayInLuanda,
} from "@pww/shared";
import { useMemo } from "react";
import { demoMissions } from "./demo-data";
import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Missões das empresas (ADR 0014) em modo de demonstração: missões, vagas e correspondências no browser.
 * Mesmas regras (`@pww/shared/missions`) que a app móvel; a troca para a API faz-se aqui.
 */
export type MissionStatus = "draft" | "published" | "closed";

export type OrgMission = MissionDraft & {
  ref: string;
  status: MissionStatus;
  owner: "me" | "other";
  organization: string;
  createdAt: string;
  publishedAt?: string;
  closedAt?: string;
  /** Vagas já ocupadas por pessoas que não estão nesta demonstração. */
  seedTaken?: number;
};

export type AssignmentEvent = { status: AssignmentStatus; at: string; note?: string };

/** Correspondência: o dossiê de trabalho de uma vaga aceite. */
export type Assignment = {
  id: string;
  missionId: string;
  slot: number;
  assignee: string;
  assigneeKind: "person" | "organization";
  mine: boolean;
  acceptedAt: string;
  updatedAt: string;
  answers: Record<string, FormAnswer>;
  status: AssignmentStatus;
  note?: string;
  history: AssignmentEvent[];
};

type State = { missions: OrgMission[]; assignments: Assignment[] };

const store = createLocalStore<State>("pww-demo-org-missions-v1", {
  missions: [],
  assignments: [],
});

const now = () => new Date().toISOString();
const newRef = () =>
  `PWW-MISS-${String(((crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) % 90000) + 10000)}`;

export function emptyMission(organization: string): Omit<OrgMission, "id"> {
  const start = addDays(todayInLuanda(), 1);
  return {
    title: "",
    objective: "",
    category: "market_research",
    fieldwork: true,
    region: "",
    audience: "explorers",
    slots: 10,
    requirements: [],
    deliverables: [],
    startsOn: start,
    endsOn: addDays(start, 6),
    paymentMode: "total",
    budget: 0,
    ref: newRef(),
    status: "draft",
    owner: "me",
    organization,
    createdAt: now(),
  };
}

/** As missões de demonstração antigas viram missões completas, com entregas tiradas das evidências. */
function deliverablesFrom(evidence: string[]): FormQuestion[] {
  return evidence.map((item, index) => ({
    id: `e${index + 1}`,
    type: /foto/i.test(item)
      ? "photo"
      : /gps|coordenad|contact/i.test(item)
        ? "short_text"
        : "long_text",
    title: item,
    required: true,
    options: [],
  }));
}

const SEEDS: OrgMission[] = demoMissions.map((m, index) => ({
  id: m.id,
  ref: m.ref,
  title: m.title,
  objective: m.summary,
  category: m.category,
  fieldwork: m.fieldwork,
  region: m.region,
  audience: index === 1 ? "both" : "explorers",
  slots: m.slots.total,
  requirements: m.requirements,
  deliverables: deliverablesFrom(m.evidence),
  startsOn: "2026-12-01",
  endsOn: m.deadline.slice(0, 10),
  paymentMode: "total",
  budget: m.budget,
  status: "published",
  owner: "other",
  organization: m.organization,
  createdAt: "2026-11-28T09:00:00Z",
  publishedAt: "2026-11-30T09:00:00Z",
  seedTaken: m.slots.taken,
}));

/** Ao publicar em demonstração, duas vagas são aceites para a empresa poder experimentar o acompanhamento. */
function demoAssignments(mission: OrgMission): Assignment[] {
  const names: Array<[string, "person" | "organization"]> =
    mission.audience === "organizations"
      ? [
          ["Kilamba Estudos, Lda.", "organization"],
          ["Benguela Dados, Lda.", "organization"],
        ]
      : [
          ["Membro PWW·4F21", "person"],
          ["Membro PWW·9A07", "person"],
        ];
  return names.slice(0, Math.min(mission.slots, 2)).map(([assignee, kind], index) => {
    const done = index === 0;
    const at = new Date(Date.now() - (index + 1) * 3_600_000).toISOString();
    return {
      id: crypto.randomUUID(),
      missionId: mission.id,
      slot: index + 1,
      assignee,
      assigneeKind: kind,
      mine: false,
      acceptedAt: at,
      updatedAt: at,
      answers: done
        ? Object.fromEntries(
            mission.deliverables.map((q) => [
              q.id,
              q.type === "photo"
                ? []
                : q.type === "number"
                  ? 1250
                  : q.type === "yes_no"
                    ? true
                    : q.type === "single_choice"
                      ? (q.options[0] ?? null)
                      : q.type === "multi_choice"
                        ? q.options.slice(0, 1)
                        : "Entrega de demonstração: visitei os três postos e registei os preços de manhã.",
            ]),
          )
        : {},
      status: done ? "submitted" : "in_progress",
      history: done
        ? [
            { status: "in_progress", at },
            { status: "submitted", at: now() },
          ]
        : [{ status: "in_progress", at }],
    };
  });
}

/** Sem decisão em 72 h, a entrega é aprovada (ADR 0014, ponto 4). Aplicado ao ler. */
function withAutoApprove(assignments: Assignment[]): Assignment[] {
  const limit = Date.now() - MISSION_REVIEW_HOURS * 3_600_000;
  return assignments.map((a) => {
    const sent = [...a.history].reverse().find((e) => e.status === "submitted");
    return a.status === "submitted" && sent && new Date(sent.at).getTime() <= limit
      ? {
          ...a,
          status: "approved",
          history: [...a.history, { status: "approved", at: sent.at, note: "auto" }],
        }
      : a;
  });
}

// ── Leitura ────────────────────────────────────────────────────────────────

export function useOrgMissions() {
  const state = useLocalStore(store);
  return useMemo(() => {
    const assignments = withAutoApprove(state.assignments);
    const missions = [
      ...state.missions,
      ...SEEDS.filter((s) => !state.missions.some((m) => m.id === s.id)),
    ];
    const takenOf = (mission: OrgMission) =>
      (mission.seedTaken ?? 0) + assignments.filter((a) => a.missionId === mission.id).length;
    return {
      missions,
      assignments,
      takenOf,
      getMission: (id: string) => missions.find((m) => m.id === id),
      getAssignment: (id: string) => assignments.find((a) => a.id === id),
      assignmentsOf: (missionId: string) =>
        assignments.filter((a) => a.missionId === missionId).sort((a, b) => a.slot - b.slot),
      myAssignmentFor: (missionId: string) =>
        assignments.find((a) => a.missionId === missionId && a.mine),
      perSlotOf: (mission: OrgMission) => missionPayout(mission.budget, mission.slots).perSlot,
    };
  }, [state]);
}

// ── Acções ─────────────────────────────────────────────────────────────────

export function saveMissionDraft(change: Partial<OrgMission>, id?: string): string {
  const missionId = id ?? crypto.randomUUID();
  store.set((prev) => {
    const existing = prev.missions.find((m) => m.id === missionId);
    if (existing && existing.status !== "draft") return prev;
    const next: OrgMission = existing
      ? { ...existing, ...change, id: missionId }
      : { ...emptyMission(change.organization ?? ""), ...change, id: missionId };
    return {
      ...prev,
      missions: existing
        ? prev.missions.map((m) => (m.id === missionId ? next : m))
        : [next, ...prev.missions],
    };
  });
  return missionId;
}

export function publishMission(id: string) {
  store.set((prev) => {
    const mission = prev.missions.find((m) => m.id === id);
    if (mission?.status !== "draft") return prev;
    const published: OrgMission = { ...mission, status: "published", publishedAt: now() };
    return {
      missions: prev.missions.map((m) => (m.id === id ? published : m)),
      assignments: [...demoAssignments(published), ...prev.assignments],
    };
  });
}

export const closeMission = (id: string) =>
  store.set((prev) => ({
    ...prev,
    missions: prev.missions.map((m) =>
      m.id === id && m.status === "published" ? { ...m, status: "closed", closedAt: now() } : m,
    ),
  }));

export const removeMissionDraft = (id: string) =>
  store.set((prev) => ({
    ...prev,
    missions: prev.missions.filter((m) => !(m.id === id && m.status === "draft")),
  }));

/** Aceitar uma vaga cria logo a correspondência dessa vaga. Devolve o id, ou null se já não há vaga. */
export function acceptMission(
  mission: OrgMission,
  taken: number,
  assignee: string,
  kind: "person" | "organization",
): string | null {
  const existing = store.read().assignments.find((a) => a.missionId === mission.id && a.mine);
  if (existing) return existing.id;
  if (mission.status !== "published" || taken >= mission.slots) return null;
  const id = crypto.randomUUID();
  store.set((prev) => {
    const used = prev.assignments.filter((a) => a.missionId === mission.id).map((a) => a.slot);
    const at = now();
    return {
      ...prev,
      assignments: [
        {
          id,
          missionId: mission.id,
          slot: Math.max(mission.seedTaken ?? 0, ...used, 0) + 1,
          assignee,
          assigneeKind: kind,
          mine: true,
          acceptedAt: at,
          updatedAt: at,
          answers: {},
          status: "in_progress",
          history: [{ status: "in_progress", at }],
        },
        ...prev.assignments,
      ],
    };
  });
  return id;
}

export const saveAssignmentAnswers = (id: string, answers: Record<string, FormAnswer>) =>
  store.set((prev) => ({
    ...prev,
    assignments: prev.assignments.map((a) =>
      a.id === id && (a.status === "in_progress" || a.status === "changes_requested")
        ? { ...a, answers, updatedAt: now() }
        : a,
    ),
  }));

export const transitionAssignment = (id: string, to: AssignmentStatus, note?: string) =>
  store.set((prev) => ({
    ...prev,
    assignments: withAutoApprove(prev.assignments).map((a) =>
      a.id === id && canAssignmentTransition(a.status, to)
        ? {
            ...a,
            status: to,
            note: to === "changes_requested" ? note : a.note,
            updatedAt: now(),
            history: [...a.history, { status: to, at: now(), note }],
          }
        : a,
    ),
  }));
