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
import * as Crypto from "expo-crypto";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { storage } from "@/lib/storage";

import { DEMO_MISSIONS, type Mission } from "./data";

/**
 * Missões das empresas (ADR 0014) em modo de demonstração: missões, vagas e correspondências no dispositivo.
 * Quando houver o módulo `missions` na API, a troca faz-se aqui.
 */
const KEY = "pww.mobile.org-missions.v1";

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

const now = () => new Date().toISOString();
const _id8 = () => Crypto.randomUUID().slice(0, 8);
const newRef = () => `PWW-MISS-${String(Math.floor(Math.random() * 90000) + 10000)}`;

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

/** As missões de demonstração antigas viram missões completas, com entregas tiradas das evidências pedidas. */
function deliverablesFrom(evidence: string[]): FormQuestion[] {
  return evidence.map((item, index) => ({
    id: `e${index + 1}`,
    type: /foto/i.test(item)
      ? "photo"
      : /gps|coordenad|localiza/i.test(item)
        ? "short_text"
        : "long_text",
    title: item,
    required: true,
    options: [],
  }));
}

const SEEDS: OrgMission[] = DEMO_MISSIONS.map((m: Mission) => ({
  id: m.id,
  ref: m.ref,
  title: m.title,
  objective: m.summary,
  category: m.category,
  fieldwork: m.fieldwork,
  region: m.region,
  audience: m.id === "m-3" ? "both" : "explorers",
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

const DEMO_ASSIGNEES: Array<[string, "person" | "organization"]> = [
  ["Membro PWW·4F21", "person"],
  ["Membro PWW·9A07", "person"],
  ["Kilamba Estudos, Lda.", "organization"],
];

/** Ao publicar em demonstração, duas vagas são aceites para a empresa poder experimentar o acompanhamento. */
function demoAssignments(mission: OrgMission): Assignment[] {
  const count = Math.min(mission.slots, 2);
  return Array.from({ length: count }, (_, index) => {
    const [name, kind] =
      mission.audience === "organizations"
        ? ([
            index === 0 ? "Kilamba Estudos, Lda." : "Benguela Dados, Lda.",
            "organization",
          ] as const)
        : (DEMO_ASSIGNEES[index] ?? DEMO_ASSIGNEES[0]);
    const assignee = name;
    const done = index === 0;
    const answers: Record<string, FormAnswer> = done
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
      : {};
    const at = new Date(Date.now() - (index + 1) * 3_600_000).toISOString();
    return {
      id: Crypto.randomUUID(),
      missionId: mission.id,
      slot: index + 1,
      assignee,
      assigneeKind: kind,
      mine: false,
      acceptedAt: at,
      updatedAt: at,
      answers,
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

/** Sem decisão em 72 h, a entrega é aprovada (ADR 0014, ponto 4). */
function applyAutoApprove(assignments: Assignment[]): Assignment[] {
  const limit = Date.now() - MISSION_REVIEW_HOURS * 3_600_000;
  return assignments.map((a) => {
    const sent = a.history.findLast((e) => e.status === "submitted");
    return a.status === "submitted" && sent && new Date(sent.at).getTime() <= limit
      ? {
          ...a,
          status: "approved",
          history: [...a.history, { status: "approved", at: now(), note: "auto" }],
        }
      : a;
  });
}

function parse(raw: string | null): State {
  if (!raw) return { missions: [], assignments: [] };
  try {
    const value = JSON.parse(raw) as Partial<State>;
    return {
      missions: Array.isArray(value.missions) ? value.missions : [],
      assignments: Array.isArray(value.assignments) ? value.assignments : [],
    };
  } catch {
    return { missions: [], assignments: [] };
  }
}

type Value = {
  ready: boolean;
  missions: OrgMission[];
  assignments: Assignment[];
  getMission: (id: string) => OrgMission | undefined;
  assignmentsOf: (missionId: string) => Assignment[];
  myAssignmentFor: (missionId: string) => Assignment | undefined;
  getAssignment: (id: string) => Assignment | undefined;
  takenOf: (mission: OrgMission) => number;
  perSlotOf: (mission: OrgMission) => number;
  saveDraft: (change: Partial<OrgMission>, id?: string) => string;
  publish: (id: string) => void;
  close: (id: string) => void;
  removeDraft: (id: string) => void;
  accept: (missionId: string, assignee: string, kind: "person" | "organization") => string | null;
  saveAnswers: (assignmentId: string, answers: Record<string, FormAnswer>) => void;
  transition: (assignmentId: string, to: AssignmentStatus, note?: string) => void;
};

const Context = createContext<Value | null>(null);

export function OrgMissionsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ missions: [], assignments: [] });
  const [ready, setReady] = useState(false);
  const current = useRef(state);
  const loaded = useRef(false);

  useEffect(() => {
    void storage.get(KEY).then((raw) => {
      const stored = parse(raw);
      const next = { ...stored, assignments: applyAutoApprove(stored.assignments) };
      loaded.current = true;
      current.current = next;
      setState(next);
      setReady(true);
    });
  }, []);

  const commit = useCallback((change: (prev: State) => State) => {
    if (!loaded.current) return;
    const next = change(current.current);
    current.current = next;
    setState(next);
    void storage.set(KEY, JSON.stringify(next));
  }, []);

  const missions = useMemo(
    () => [...state.missions, ...SEEDS.filter((s) => !state.missions.some((m) => m.id === s.id))],
    [state.missions],
  );

  const value = useMemo<Value>(() => {
    const assignmentsOf = (missionId: string) =>
      state.assignments.filter((a) => a.missionId === missionId).sort((a, b) => a.slot - b.slot);
    const takenOf = (mission: OrgMission) =>
      (mission.seedTaken ?? 0) + state.assignments.filter((a) => a.missionId === mission.id).length;
    return {
      ready,
      missions,
      assignments: state.assignments,
      getMission: (id) => missions.find((m) => m.id === id),
      assignmentsOf,
      myAssignmentFor: (missionId) =>
        state.assignments.find((a) => a.missionId === missionId && a.mine),
      getAssignment: (id) => state.assignments.find((a) => a.id === id),
      takenOf,
      perSlotOf: (mission) => missionPayout(mission.budget, mission.slots).perSlot,
      saveDraft: (change, id) => {
        const missionId = id ?? Crypto.randomUUID();
        commit((prev) => {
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
      },
      publish: (id) =>
        commit((prev) => {
          const mission = prev.missions.find((m) => m.id === id);
          if (mission?.status !== "draft") return prev;
          const published: OrgMission = { ...mission, status: "published", publishedAt: now() };
          return {
            missions: prev.missions.map((m) => (m.id === id ? published : m)),
            assignments: [...demoAssignments(published), ...prev.assignments],
          };
        }),
      close: (id) =>
        commit((prev) => ({
          ...prev,
          missions: prev.missions.map((m) =>
            m.id === id && m.status === "published"
              ? { ...m, status: "closed", closedAt: now() }
              : m,
          ),
        })),
      removeDraft: (id) =>
        commit((prev) => ({
          ...prev,
          missions: prev.missions.filter((m) => !(m.id === id && m.status === "draft")),
        })),
      accept: (missionId, assignee, kind) => {
        const mission = missions.find((m) => m.id === missionId);
        if (mission?.status !== "published") return null;
        const existing = current.current.assignments.find(
          (a) => a.missionId === missionId && a.mine,
        );
        if (existing) return existing.id;
        if (takenOf(mission) >= mission.slots) return null;
        const assignmentId = Crypto.randomUUID();
        commit((prev) => {
          const slots = prev.assignments
            .filter((a) => a.missionId === missionId)
            .map((a) => a.slot);
          const slot = Math.max(mission.seedTaken ?? 0, ...slots, 0) + 1;
          const at = now();
          return {
            ...prev,
            assignments: [
              {
                id: assignmentId,
                missionId,
                slot,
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
        return assignmentId;
      },
      saveAnswers: (assignmentId, answers) =>
        commit((prev) => ({
          ...prev,
          assignments: prev.assignments.map((a) =>
            a.id === assignmentId &&
            (a.status === "in_progress" || a.status === "changes_requested")
              ? { ...a, answers, updatedAt: now() }
              : a,
          ),
        })),
      transition: (assignmentId, to, note) =>
        commit((prev) => ({
          ...prev,
          assignments: prev.assignments.map((a) =>
            a.id === assignmentId && canAssignmentTransition(a.status, to)
              ? {
                  ...a,
                  status: to,
                  note: to === "changes_requested" ? note : a.note,
                  updatedAt: now(),
                  history: [...a.history, { status: to, at: now(), note }],
                }
              : a,
          ),
        })),
    };
  }, [ready, missions, state.assignments, commit]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useOrgMissions() {
  const value = useContext(Context);
  if (!value) throw new Error("useOrgMissions deve ser usado dentro de OrgMissionsProvider");
  return value;
}

/** Converte para o cartão de missão existente (lista e início). O valor mostrado é o que cada vaga recebe. */
export function toCard(mission: OrgMission, taken: number): Mission {
  return {
    id: mission.id,
    ref: mission.ref,
    title: mission.title,
    summary: mission.objective,
    organization: mission.organization,
    category: mission.category,
    region: mission.fieldwork ? mission.region : mission.region || "Nacional",
    deadline: `${mission.endsOn}T23:59:00Z`,
    budget: missionPayout(mission.budget, mission.slots).perSlot,
    slots: { taken: Math.min(taken, mission.slots), total: mission.slots },
    fieldwork: mission.fieldwork,
    requirements: mission.requirements,
    evidence: mission.deliverables.map((q) => q.title),
  };
}
