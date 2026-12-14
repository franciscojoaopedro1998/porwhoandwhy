import type { DiscoveryCategory, Province } from "@pww/shared";
import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Conta (modo demonstração, no browser): interesses, consentimentos, perfil público e pedido de eliminação.
 * Em produção: members.members (interesses, visibilidade), members.consents e members.deletion_requests.
 */

// ── Interesses ──────────────────────────────────────────────────────────────────────────────────
export type Interests = {
  categories: DiscoveryCategory[];
  provinces: Province[];
  onboarded: boolean;
};
const interests = createLocalStore<Interests>("pww-demo-interests-topics-v1", {
  categories: [],
  provinces: [],
  onboarded: false,
});
export const useInterestTopics = () => useLocalStore(interests);
export const saveInterests = (value: Omit<Interests, "onboarded">) =>
  interests.set({ ...value, onboarded: true });

// ── Consentimentos ──────────────────────────────────────────────────────────────────────────────
/** Versão em vigor de cada documento (data de publicação). Mudar a versão pede nova aceitação. */
export const LEGAL_VERSIONS = { terms: "2026-12-11", privacy: "2026-12-11" } as const;
export type LegalDocument = keyof typeof LEGAL_VERSIONS;
export type Consent = { version: string; acceptedAt: string };
const consents = createLocalStore<Partial<Record<LegalDocument, Consent>>>(
  "pww-demo-consents-v1",
  {},
);
export const useConsents = () => useLocalStore(consents);
export const readConsents = consents.read;
export const acceptDocument = (doc: LegalDocument) =>
  consents.set((prev) => ({
    ...prev,
    [doc]: { version: LEGAL_VERSIONS[doc], acceptedAt: new Date().toISOString() },
  }));
export const hasAcceptedCurrent = (
  all: Partial<Record<LegalDocument, Consent>>,
  doc: LegalDocument,
) => all[doc]?.version === LEGAL_VERSIONS[doc];

// ── Perfil público ──────────────────────────────────────────────────────────────────────────────
export type PublicProfileSettings = {
  slug: string;
  bio: string;
  showFullName: boolean;
  showEarnings: boolean;
  showProvince: boolean;
};
const profileSettings = createLocalStore<PublicProfileSettings>("pww-demo-profile-settings-v1", {
  slug: "nzinga-domingos",
  bio: "Exploradora no Planalto Central. Agricultura, cooperativas e fornecedores locais.",
  showFullName: true,
  showEarnings: true,
  showProvince: true,
});
export const useProfileSettings = () => useLocalStore(profileSettings);
export const saveProfileSettings = (value: PublicProfileSettings) => profileSettings.set(value);

// ── Eliminação de conta ─────────────────────────────────────────────────────────────────────────
export const DELETION_GRACE_DAYS = 30;
export type DeletionRequest = { requestedAt: string; scheduledFor: string; reason?: string };
const deletion = createLocalStore<DeletionRequest | null>("pww-demo-deletion-v1", null);
export const useDeletionRequest = () => useLocalStore(deletion);
export const requestDeletion = (reason?: string) => {
  const now = new Date();
  deletion.set({
    requestedAt: now.toISOString(),
    scheduledFor: new Date(now.getTime() + DELETION_GRACE_DAYS * 86_400_000).toISOString(),
    reason,
  });
};
export const cancelDeletion = () => deletion.set(null);

/** Portabilidade: tudo o que a demo guarda sobre o utilizador, num ficheiro JSON. */
export function exportMyData() {
  const data: Record<string, unknown> = { exportedAt: new Date().toISOString() };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("pww-")) data[key] = JSON.parse(localStorage.getItem(key) ?? "null");
    }
  } catch {
    // sem armazenamento
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `por-who-why-dados-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Experiência ──────────────────────────────────────────────────────────────────────────────────
export type ExperienceLevel = "starter" | "some" | "professional";
export type Experience = { level: ExperienceLevel | null; skills: string[] };
const experience = createLocalStore<Experience>("pww-demo-experience-v1", {
  level: null,
  skills: [],
});
export const useExperience = () => useLocalStore(experience);
export const saveExperience = (value: Experience) => experience.set(value);
export const SKILLS = [
  "interviews",
  "photography",
  "surveys",
  "mapping",
  "data",
  "local_languages",
  "negotiation",
  "events",
] as const;
export type Skill = (typeof SKILLS)[number];
