import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Links de convite (organização → funcionários; grupo → investigadores).
 * Token aleatório, papel definido, validade e limite de utilizações; podem ser revogados a qualquer momento.
 * Em produção o token é guardado com hash no servidor e validado em /join/<token>.
 */
export type InviteTarget = { kind: "organization" | "group"; name: string; slug?: string };
export type InviteLink = {
  token: string;
  target: InviteTarget;
  role: string;
  createdAt: string;
  expiresAt: string;
  maxUses: number;
  uses: number;
  revoked: boolean;
};

const store = createLocalStore<InviteLink[]>("pww-demo-invites-v1", []);
export const useInviteLinks = () => useLocalStore(store);
export const readInviteLinks = store.read;

const randomToken = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => b.toString(36).padStart(2, "0"))
    .join("")
    .slice(0, 16);
};

export function createInviteLink(target: InviteTarget, role: string, days = 7, maxUses = 20) {
  const now = new Date();
  const link: InviteLink = {
    token: randomToken(),
    target,
    role,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + days * 86_400_000).toISOString(),
    maxUses,
    uses: 0,
    revoked: false,
  };
  store.set((prev) => [link, ...prev]);
  return link;
}

export const revokeInviteLink = (token: string) =>
  store.set((prev) => prev.map((l) => (l.token === token ? { ...l, revoked: true } : l)));

export const useInviteLink = (token: string) =>
  useLocalStore(store).find((l) => l.token === token) ?? null;

export const inviteStatus = (link: InviteLink, now = Date.now()) =>
  link.revoked
    ? "revoked"
    : new Date(link.expiresAt).getTime() < now
      ? "expired"
      : link.uses >= link.maxUses
        ? "exhausted"
        : "valid";

export const redeemInvite = (token: string) =>
  store.set((prev) => prev.map((l) => (l.token === token ? { ...l, uses: l.uses + 1 } : l)));

export const inviteUrl = (token: string) =>
  `${typeof window === "undefined" ? "" : window.location.origin}/join/${token}`;
