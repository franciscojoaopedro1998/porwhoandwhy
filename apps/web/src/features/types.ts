import type { DiscoveryCategory, DiscoveryStatus, EvidenceKind, MemberRole } from "@pww/shared";

export type Evidence = {
  id: string;
  kind: EvidenceKind;
  name: string;
  note?: string;
  sizeBytes?: number;
  capturedAt: string;
};

export type StatusChange = {
  id: string;
  from: DiscoveryStatus | null;
  to: DiscoveryStatus;
  at: string;
  actor: string;
  /** O que foi efectivamente verificado (Proof of Discovery). */
  note?: string;
};

export type Discovery = {
  id: string;
  clientId: string;
  ref: string | null;
  title: string;
  category: DiscoveryCategory | null;
  summary: string | null;
  description: string | null;
  status: DiscoveryStatus;
  location: { label: string; latitude?: number; longitude?: number } | null;
  observedAt: string | null;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  sources: string[];
  collectionMethod: string | null;
  evidence: Evidence[];
  history: StatusChange[];
  author: { ref: string; name: string };
};

export type Mission = {
  id: string;
  ref: string;
  title: string;
  summary: string;
  organization: string;
  category: DiscoveryCategory;
  region: string;
  deadline: string;
  /** Kwanzas (AOA). Orçamento definido antes da execução. */
  budget: number;
  slots: { taken: number; total: number };
  fieldwork: boolean;
  requirements: string[];
  evidence: string[];
};

export type Credential = {
  id: string;
  mission: string;
  role: string;
  organizer: string;
  validUntil: string;
  status: "active" | "expired" | "revoked";
  permissions: string[];
};

export type Member = {
  id: string;
  ref: string;
  fullName: string;
  publicName: string;
  role: MemberRole;
  country: string;
  since: string;
  skills: string[];
  credentials: Credential[];
};

/** Dados do Quick Capture (passos Capturar + Enriquecer). */
export type CaptureInput = {
  clientId: string;
  title: string;
  category?: DiscoveryCategory;
  summary?: string;
  location?: { label: string; latitude?: number; longitude?: number };
  observedAt?: string;
  sources?: string[];
  collectionMethod?: string;
  evidence?: { name: string; kind: EvidenceKind; sizeBytes: number }[];
};
