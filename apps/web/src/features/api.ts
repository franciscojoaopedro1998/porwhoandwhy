import {
  canTransition,
  type DiscoveryCategory,
  type DiscoveryStatus,
  DiscoverySubmitRequirements,
  formatDiscoveryRef,
} from "@pww/shared";
import { demoDiscoveries, demoMember, demoMissions, demoNetwork } from "./demo-data";
import { readSession } from "./session";
import type { CaptureInput, Discovery, Member, Mission } from "./types";

/**
 * Fonte de dados da app web.
 * - Modo demonstração (padrão, `VITE_DEMO_MODE` ≠ "false"): dados fictícios + rascunhos guardados no browser.
 * - Modo real: API `/api/v1` (descobertas). Missões, rede e membro ainda não têm endpoint → dados de demo.
 * Trocar de fonte é só aqui; os ecrãs usam os hooks de `queries.ts`.
 */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== "false";
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
// Autenticação temporária (ADR 0006): até ao Better Auth, o membro de desenvolvimento vai no cabeçalho.
export const DEV_MEMBER_ID = import.meta.env.VITE_DEV_MEMBER_ID ?? "";

const wait = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

// ── Modo demonstração: "base de dados" no browser ───────────────────────────────────────────────
const STORAGE_KEY = "pww-demo-discoveries-v1";
let store: Discovery[] | null = null;

function load(): Discovery[] {
  if (store) return store;
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(STORAGE_KEY);
    store = raw ? (JSON.parse(raw) as Discovery[]) : structuredClone(demoDiscoveries);
  } catch {
    store = structuredClone(demoDiscoveries);
  }
  return store;
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // sem armazenamento: os dados valem só nesta sessão
  }
}

const nextRef = (all: Discovery[]) => {
  const max = Math.max(
    0,
    ...all.map((d) => Number(d.ref?.replace("PWW-DISC-", "") ?? 0)),
    ...demoNetwork.map((d) => Number(d.ref?.replace("PWW-DISC-", "") ?? 0)),
  );
  return formatDiscoveryRef(max + 1);
};

const now = () => new Date().toISOString();

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

const demo = {
  async listMine() {
    await wait();
    return [...load()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async get(id: string) {
    await wait(150);
    const found = load().find((d) => d.id === id) ?? demoNetwork.find((d) => d.id === id);
    if (!found) throw new ApiError("DISCOVERY_NOT_FOUND", "Not found");
    return found;
  },
  async capture(input: CaptureInput) {
    await wait();
    const all = load();
    const existing = all.find((d) => d.clientId === input.clientId);
    if (existing) return existing; // idempotente, como a API
    const at = now();
    const discovery: Discovery = {
      id: `d-${crypto.randomUUID()}`,
      clientId: input.clientId,
      ref: null,
      title: input.title,
      category: input.category ?? null,
      summary: input.summary ?? null,
      description: null,
      status: "draft",
      location: input.location ?? null,
      observedAt: input.observedAt ?? null,
      submittedAt: null,
      createdAt: at,
      updatedAt: at,
      sources: input.sources ?? [],
      collectionMethod: input.collectionMethod ?? null,
      evidence: (input.evidence ?? []).map((e) => ({
        id: crypto.randomUUID(),
        kind: e.kind,
        name: e.name,
        sizeBytes: e.sizeBytes,
        capturedAt: at,
      })),
      history: [
        { id: crypto.randomUUID(), from: null, to: "draft", at, actor: demoMember.fullName },
      ],
      author: { ref: demoMember.ref, name: demoMember.fullName },
    };
    all.unshift(discovery);
    persist();
    return discovery;
  },
  async submit(id: string) {
    await wait(400);
    const all = load();
    const d = all.find((x) => x.id === id);
    if (!d) throw new ApiError("DISCOVERY_NOT_FOUND", "Not found");
    if (!canTransition(d.status, "registered"))
      throw new ApiError("INVALID_TRANSITION", "Already submitted");
    const check = DiscoverySubmitRequirements.safeParse(d);
    if (!check.success) {
      throw new ApiError("DISCOVERY_INCOMPLETE", "Incomplete", {
        missing: check.error.issues.map((i) => String(i.path[0])),
      });
    }
    const at = now();
    const push = (from: DiscoveryStatus, to: DiscoveryStatus) =>
      d.history.push({ id: crypto.randomUUID(), from, to, at, actor: demoMember.fullName });
    d.ref = d.ref ?? nextRef(all);
    push(d.status, "registered");
    d.status = "registered";
    if (d.evidence.length > 0) {
      push("registered", "evidence_provided");
      d.status = "evidence_provided";
    }
    d.submittedAt = at;
    d.updatedAt = at;
    persist();
    return d;
  },
};

// ── Modo real: API Elysia ────────────────────────────────────────────────────────────────────────
type ApiRow = {
  id: string;
  clientId: string;
  ref: string | null;
  title: string;
  category: DiscoveryCategory | null;
  summary: string | null;
  description: string | null;
  status: DiscoveryStatus;
  locationLabel: string | null;
  latitude: number | null;
  longitude: number | null;
  observedAt: string | null;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  sources: string[];
  collectionMethod: string | null;
};

type ApiHistoryRow = {
  id: string;
  fromStatus: DiscoveryStatus | null;
  toStatus: DiscoveryStatus;
  actorId: string | null;
  note: string | null;
  createdAt: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-Member-Id": DEV_MEMBER_ID, ...init?.headers },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: { code: string; message: string; details?: unknown };
    } | null;
    throw new ApiError(
      body?.error?.code ?? "HTTP_ERROR",
      body?.error?.message ?? res.statusText,
      body?.error?.details,
    );
  }
  return (await res.json()) as T;
}

const toDiscovery = (row: ApiRow, history: ApiHistoryRow[] = []): Discovery => ({
  id: row.id,
  clientId: row.clientId,
  ref: row.ref,
  title: row.title,
  category: row.category,
  summary: row.summary,
  description: row.description,
  status: row.status,
  location: row.locationLabel
    ? {
        label: row.locationLabel,
        latitude: row.latitude ?? undefined,
        longitude: row.longitude ?? undefined,
      }
    : null,
  observedAt: row.observedAt,
  submittedAt: row.submittedAt,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  sources: row.sources,
  collectionMethod: row.collectionMethod,
  evidence: [], // TODO: endpoint de evidências (upload S3 pré-assinado)
  history: history
    .map((h) => ({
      id: h.id,
      from: h.fromStatus,
      to: h.toStatus,
      at: h.createdAt,
      actor: h.actorId ?? "—",
      note: h.note ?? undefined,
    }))
    .reverse(),
  author: { ref: demoMember.ref, name: demoMember.fullName },
});

const real = {
  async listMine() {
    const res = await request<{ data: ApiRow[] }>("/discoveries?limit=100");
    return res.data.map((row) => toDiscovery(row));
  },
  async get(id: string) {
    const [row, history] = await Promise.all([
      request<ApiRow>(`/discoveries/${id}`),
      request<ApiHistoryRow[]>(`/discoveries/${id}/history`),
    ]);
    return toDiscovery(row, history);
  },
  async capture(input: CaptureInput) {
    const created = await request<ApiRow>("/discoveries", {
      method: "POST",
      body: JSON.stringify({
        clientId: input.clientId,
        title: input.title,
        category: input.category,
        summary: input.summary,
        location: input.location,
        observedAt: input.observedAt,
      }),
    });
    if (input.sources?.length || input.collectionMethod) {
      await request<ApiRow>(`/discoveries/${created.id}`, {
        method: "PATCH",
        body: JSON.stringify({ sources: input.sources, collectionMethod: input.collectionMethod }),
      });
    }
    return toDiscovery(created);
  },
  async submit(id: string) {
    return toDiscovery(await request<ApiRow>(`/discoveries/${id}/submit`, { method: "POST" }));
  },
};

const source = DEMO_MODE ? demo : real;

export const api = {
  listMine: (): Promise<Discovery[]> => source.listMine(),
  getDiscovery: (id: string): Promise<Discovery> => source.get(id),
  captureDiscovery: (input: CaptureInput): Promise<Discovery> => source.capture(input),
  submitDiscovery: (id: string): Promise<Discovery> => source.submit(id),
  // Sem endpoint ainda: dados de demonstração em ambos os modos.
  listNetwork: async (): Promise<Discovery[]> => {
    await wait();
    return demoNetwork;
  },
  listMissions: async (): Promise<Mission[]> => {
    await wait();
    return demoMissions;
  },
  me: async (): Promise<Member> => {
    await wait(100);
    // Modo demonstração: o perfil fictício com o nome da sessão iniciada.
    const session = readSession();
    return session ? { ...demoMember, fullName: session.user.name } : demoMember;
  },
  findMemberByRef: async (ref: string): Promise<Member | null> => {
    await wait(150);
    return ref === demoMember.ref ? demoMember : null;
  },
};
