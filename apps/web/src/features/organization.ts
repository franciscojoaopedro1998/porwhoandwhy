import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Organizações (empresas de pesquisa, empresas compradoras, instituições) e a sua equipa.
 * O administrador convida funcionários por e-mail; cada um recebe conta própria e Member ID ao aceitar.
 * Em produção: Better Auth "organization" plugin (membros, convites, papéis) — como no Wawera (ADR 0004 de lá).
 */
export type OrgKind = "research_company" | "company" | "institution";
export type TeamRole = "admin" | "researcher" | "reviewer" | "finance";
export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: "active" | "invited";
  ref?: string;
  invitedAt: string;
};

export type Organization = {
  name: string;
  kind: OrgKind;
  nif?: string;
  seats: number;
  team: TeamMember[];
};

const store = createLocalStore<Organization | null>("pww-demo-organization-v1", null);
export const useOrganization = () => useLocalStore(store);

export function createOrganization(input: {
  name: string;
  kind: OrgKind;
  nif?: string;
  admin: { name: string; email: string };
}) {
  store.set({
    name: input.name,
    kind: input.kind,
    nif: input.nif,
    seats: 10,
    team: [
      {
        id: crypto.randomUUID(),
        name: input.admin.name,
        email: input.admin.email,
        role: "admin",
        status: "active",
        ref: "PWW-ANG-000129",
        invitedAt: new Date().toISOString(),
      },
    ],
  });
}

export function inviteMembers(emails: string[], role: TeamRole) {
  store.set((prev) => {
    if (!prev) return prev;
    const existing = new Set(prev.team.map((t) => t.email.toLowerCase()));
    const fresh = emails
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e && !existing.has(e))
      .map((email) => ({
        id: crypto.randomUUID(),
        name: email.split("@")[0] ?? email,
        email,
        role,
        status: "invited" as const,
        invitedAt: new Date().toISOString(),
      }));
    return { ...prev, team: [...prev.team, ...fresh] };
  });
}

export const updateMemberRole = (id: string, role: TeamRole) =>
  store.set((prev) =>
    prev ? { ...prev, team: prev.team.map((t) => (t.id === id ? { ...t, role } : t)) } : prev,
  );

export const removeMember = (id: string) =>
  store.set((prev) => (prev ? { ...prev, team: prev.team.filter((t) => t.id !== id) } : prev));

/** Demo: simula o funcionário a aceitar o convite. */
export const acceptInvite = (id: string) =>
  store.set((prev) =>
    prev
      ? {
          ...prev,
          team: prev.team.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: "active",
                  ref: `PWW-ANG-${String(130 + prev.team.indexOf(t)).padStart(6, "0")}`,
                }
              : t,
          ),
        }
      : prev,
  );

export const readOrganizationName = () => store.read()?.name;
