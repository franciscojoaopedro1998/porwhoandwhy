import {
  type EntityCaptureGap,
  EntityCaptureRegister,
  type EntityCategory,
  type EntityDetails,
  type EntityWitness,
  entityCaptureGaps,
  type RESPONDENT_ROLES,
  type VerifiableEntityKind,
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
import { deleteEvidence, type StoredEvidence } from "./evidence";

/**
 * Registos de terreno (ADR 0012), offline-first: tudo fica no dispositivo (SQLite no nativo).
 * - `draft`: incompleto, o explorador volta quando quiser;
 * - `queued`: completo e com consentimento, na fila para enviar quando houver rede;
 * - `synced`: aceite pela API (o envio chega com o módulo `verification`).
 */

const KEY = "pww.mobile.field-captures.v1";

export type FieldCaptureStatus = "draft" | "queued" | "synced";

export type FieldCapture = {
  clientId: string;
  kind: VerifiableEntityKind | null;
  category: EntityCategory | null;
  name: string;
  activity: string;
  holderPhone: string;
  respondent: (typeof RESPONDENT_ROLES)[number];
  details: EntityDetails;
  witnesses: EntityWitness[];
  location: { label: string; latitude?: number; longitude?: number } | null;
  evidence: StoredEvidence[];
  consentAt: string | null;
  notes: string;
  observedAt: string;
  createdAt: string;
  updatedAt: string;
  status: FieldCaptureStatus;
};

export type FieldCaptureInput = Omit<
  FieldCapture,
  "clientId" | "createdAt" | "updatedAt" | "status"
>;

export const emptyDetails = (): EntityDetails => ({
  products: [],
  season: [],
  payments: [],
  needs: [],
});

export const emptyCapture = (): FieldCaptureInput => ({
  kind: null,
  category: null,
  name: "",
  activity: "",
  holderPhone: "",
  respondent: "holder",
  details: emptyDetails(),
  witnesses: [],
  location: null,
  evidence: [],
  consentAt: null,
  notes: "",
  observedAt: new Date().toISOString(),
});

export function captureGaps(capture: FieldCaptureInput): EntityCaptureGap[] {
  return entityCaptureGaps({
    kind: capture.kind,
    category: capture.category,
    name: capture.name,
    activity: capture.activity,
    location: capture.location,
    evidenceCount: capture.evidence.length,
    consent: Boolean(capture.consentAt),
  });
}

/** Payload que a API vai receber; validado com o mesmo schema partilhado. */
export function toRegisterPayload(clientId: string, capture: FieldCaptureInput) {
  return EntityCaptureRegister.safeParse({
    clientId,
    kind: capture.kind ?? undefined,
    category: capture.category ?? undefined,
    name: capture.name,
    activity: capture.activity,
    holderPhone: capture.holderPhone || undefined,
    respondent: capture.respondent,
    details: {
      ...capture.details,
      quantity: capture.details.quantity || undefined,
    },
    witnesses: capture.witnesses.filter((item) => item.name.trim().length >= 2),
    location: capture.location ?? undefined,
    evidence: capture.evidence.map((item) => ({
      clientId: item.clientId,
      kind: "photo",
      sha256: item.sha256,
      capturedAt: item.capturedAt,
    })),
    consent: capture.consentAt ? { given: true, at: capture.consentAt } : undefined,
    notes: capture.notes || undefined,
    observedAt: capture.observedAt,
  });
}

type StoreValue = {
  captures: FieldCapture[];
  ready: boolean;
  pendingSync: number;
  save: (input: FieldCaptureInput, clientId?: string) => string;
  queue: (input: FieldCaptureInput, clientId?: string) => { ok: true; id: string } | { ok: false };
  remove: (clientId: string) => void;
  get: (clientId: string) => FieldCapture | undefined;
};

const StoreContext = createContext<StoreValue | null>(null);

function parse(raw: string | null): FieldCapture[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (item): item is FieldCapture =>
          !!item && typeof item.clientId === "string" && Array.isArray(item.evidence),
      )
      .map((item) => ({
        // registos da versão anterior não tinham categoria, detalhes nem testemunhas
        ...emptyCapture(),
        ...item,
        details: { ...emptyDetails(), ...(item.details ?? {}) },
        witnesses: Array.isArray(item.witnesses) ? item.witnesses : [],
      }));
  } catch {
    return [];
  }
}

export function FieldCaptureProvider({ children }: { children: ReactNode }) {
  const [captures, setCaptures] = useState<FieldCapture[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    void storage.get(KEY).then((raw) => {
      if (!alive) return;
      let result = parse(raw);
      loaded.current = true;
      for (const change of pending.current) result = change(result);
      const hadPending = pending.current.length > 0;
      pending.current = [];
      current.current = result;
      setCaptures(result);
      setReady(true);
      if (hadPending) void storage.set(KEY, JSON.stringify(result));
    });
    return () => {
      alive = false;
    };
  }, []);

  // Cópia síncrona do estado: as escritas usam-na, e não o updater do setState (que o React pode repetir).
  const current = useRef<FieldCapture[]>([]);
  const loaded = useRef(false);
  const pending = useRef<((prev: FieldCapture[]) => FieldCapture[])[]>([]);

  const commit = useCallback((next: (prev: FieldCapture[]) => FieldCapture[]) => {
    // Antes de ler o que está no telemóvel, não se escreve: guardar por cima apagaria os registos.
    if (!loaded.current) {
      pending.current.push(next);
      return;
    }
    const result = next(current.current);
    current.current = result;
    setCaptures(result);
    void storage.set(KEY, JSON.stringify(result));
  }, []);

  const upsert = useCallback(
    (input: FieldCaptureInput, status: FieldCaptureStatus, clientId?: string) => {
      const id = clientId ?? Crypto.randomUUID();
      const now = new Date().toISOString();
      commit((prev) => {
        const existing = prev.find((item) => item.clientId === id);
        if (existing) {
          // fotos removidas durante a edição deixam de ocupar espaço
          const kept = new Set(input.evidence.map((item) => item.uri));
          const dropped = existing.evidence.filter((old) => !kept.has(old.uri));
          queueMicrotask(() => {
            for (const old of dropped) deleteEvidence(old.uri);
          });
          return prev.map((item) =>
            item.clientId === id ? { ...item, ...input, status, updatedAt: now } : item,
          );
        }
        return [{ ...input, clientId: id, createdAt: now, updatedAt: now, status }, ...prev];
      });
      return id;
    },
    [commit],
  );

  const save = useCallback<StoreValue["save"]>(
    (input, clientId) => upsert(input, "draft", clientId),
    [upsert],
  );

  const queue = useCallback<StoreValue["queue"]>(
    (input, clientId) => {
      const id = clientId ?? Crypto.randomUUID();
      if (!toRegisterPayload(id, input).success) return { ok: false };
      upsert(input, "queued", id);
      return { ok: true, id };
    },
    [upsert],
  );

  const remove = useCallback<StoreValue["remove"]>(
    (clientId) => {
      commit((prev) => {
        const target = prev.find((item) => item.clientId === clientId);
        const files = target?.evidence ?? [];
        queueMicrotask(() => {
          for (const evidence of files) deleteEvidence(evidence.uri);
        });
        return prev.filter((item) => item.clientId !== clientId);
      });
    },
    [commit],
  );

  const get = useCallback(
    (clientId: string) => captures.find((item) => item.clientId === clientId),
    [captures],
  );

  const value = useMemo<StoreValue>(
    () => ({
      captures,
      ready,
      pendingSync: captures.filter((item) => item.status === "queued").length,
      save,
      queue,
      remove,
      get,
    }),
    [captures, ready, save, queue, remove, get],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useFieldCaptures() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useFieldCaptures deve ser usado dentro de FieldCaptureProvider");
  return value;
}
