import type { DiscoveryCategory } from "@pww/shared";
import * as Crypto from "expo-crypto";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { Discovery } from "@/features/discover/data";
import { demoMember } from "@/features/profile/data";
import { storage } from "@/lib/storage";

/**
 * Quick Capture offline-first: os rascunhos vivem no dispositivo (SQLite no nativo,
 * localStorage na web). A sincronização com a API entra numa fase seguinte.
 */

const DRAFTS_KEY = "pww.mobile.drafts.v1";

export type DraftStatus = "draft" | "registered";

export type Draft = {
  clientId: string;
  title: string;
  category: DiscoveryCategory | null;
  summary: string;
  description: string;
  location: { label: string; latitude?: number; longitude?: number } | null;
  photoUri: string | null;
  sources: string[];
  collectionMethod: string;
  observedAt: string;
  createdAt: string;
  status: DraftStatus;
};

type DraftsValue = {
  drafts: Draft[];
  ready: boolean;
  addDraft: (draft: Omit<Draft, "clientId" | "createdAt">) => string;
  updateDraft: (clientId: string, patch: Partial<Draft>) => void;
  removeDraft: (clientId: string) => void;
  getDraft: (clientId: string) => Draft | undefined;
};

const DraftsContext = createContext<DraftsValue | null>(null);

const isDraft = (value: unknown): value is Draft => {
  if (!value || typeof value !== "object") return false;
  const draft = value as Partial<Draft>;
  return typeof draft.clientId === "string" && typeof draft.title === "string";
};

function parseDrafts(raw: string | null): Draft[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isDraft) : [];
  } catch {
    return [];
  }
}

export function DraftsProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    void storage.get(DRAFTS_KEY).then((raw) => {
      if (!alive) return;
      setDrafts(parseDrafts(raw));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const commit = useCallback((next: (prev: Draft[]) => Draft[]) => {
    setDrafts((prev) => {
      const result = next(prev);
      void storage.set(DRAFTS_KEY, JSON.stringify(result));
      return result;
    });
  }, []);

  const addDraft = useCallback<DraftsValue["addDraft"]>(
    (input) => {
      const clientId = Crypto.randomUUID();
      const draft: Draft = { ...input, clientId, createdAt: new Date().toISOString() };
      commit((prev) => [draft, ...prev]);
      return clientId;
    },
    [commit],
  );

  const updateDraft = useCallback<DraftsValue["updateDraft"]>(
    (clientId, patch) => {
      commit((prev) =>
        prev.map((draft) => (draft.clientId === clientId ? { ...draft, ...patch } : draft)),
      );
    },
    [commit],
  );

  const removeDraft = useCallback<DraftsValue["removeDraft"]>(
    (clientId) => {
      commit((prev) => prev.filter((draft) => draft.clientId !== clientId));
    },
    [commit],
  );

  const getDraft = useCallback(
    (clientId: string) => drafts.find((draft) => draft.clientId === clientId),
    [drafts],
  );

  const value = useMemo<DraftsValue>(
    () => ({ drafts, ready, addDraft, updateDraft, removeDraft, getDraft }),
    [drafts, ready, addDraft, updateDraft, removeDraft, getDraft],
  );

  return <DraftsContext.Provider value={value}>{children}</DraftsContext.Provider>;
}

export function useDrafts() {
  const value = useContext(DraftsContext);
  if (!value) throw new Error("useDrafts deve ser usado dentro de DraftsProvider");
  return value;
}

/** Rascunho apresentado com a mesma forma de uma descoberta da rede. */
export function draftAsDiscovery(draft: Draft): Discovery {
  const status = draft.status === "registered" ? "registered" : "draft";
  return {
    id: draft.clientId,
    ref: null,
    title: draft.title,
    category: draft.category ?? "field_intelligence",
    summary: draft.summary,
    description: draft.description || null,
    status,
    location: draft.location,
    observedAt: draft.observedAt,
    createdAt: draft.createdAt,
    updatedAt: draft.createdAt,
    sources: draft.sources,
    collectionMethod: draft.collectionMethod || null,
    evidence: draft.photoUri
      ? [{ id: `${draft.clientId}-photo`, kind: "photo", name: draft.photoUri }]
      : [],
    history: [
      {
        id: `${draft.clientId}-history`,
        status,
        at: draft.createdAt,
        actor: demoMember.fullName,
      },
    ],
    author: { ref: demoMember.ref, name: demoMember.fullName },
  };
}
