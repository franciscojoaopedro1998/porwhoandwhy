import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Sessão de DEMONSTRAÇÃO (guardada no browser). Será substituída pelo Better Auth (ADR 0006):
 * os ecrãs só usam `useSession`/`signIn`/`signOut`, por isso a troca fica isolada aqui.
 */
export type AuthProvider = "email" | "google" | "apple" | "tiktok";

export type AccountType = "person" | "organization";

export type Session = {
  user: { name: string; email: string; provider: AuthProvider };
  plan: "free" | "business";
  /** Conta pessoal (membro/explorador) ou de organização (empresa de pesquisa, empresa, instituição). */
  accountType: AccountType;
  /** Criar conta não pede palavra-passe (rapidez); define-se depois no painel. */
  hasPassword: boolean;
  /** O nome foi confirmado pelo utilizador (no registo por e-mail é provisório, a partir do e-mail). */
  nameSet: boolean;
};

export const PROVIDER_LABEL: Record<AuthProvider, string> = {
  email: "e-mail",
  google: "Google",
  apple: "Apple",
  tiktok: "TikTok",
};

const store = createLocalStore<Session | null>("pww-demo-session-v1", null);

export const useSession = () => useLocalStore(store);
export const readSession = store.read;

export const signIn = (
  provider: AuthProvider,
  user?: {
    name?: string;
    email?: string;
    accountType?: AccountType;
    hasPassword?: boolean;
    nameSet?: boolean;
  },
) => {
  const name = user?.name?.trim() || "Nzinga Domingos";
  store.set((prev) => ({
    user: { name, email: user?.email ?? "nzinga@exemplo.ao", provider },
    plan: prev?.plan ?? "free",
    accountType: user?.accountType ?? prev?.accountType ?? "person",
    hasPassword: user?.hasPassword ?? prev?.hasPassword ?? false,
    nameSet: user?.nameSet ?? prev?.nameSet ?? true,
  }));
  return name;
};

export const signOut = () => store.set(null);

export const activateBusinessPlan = () =>
  store.set((prev) => (prev ? { ...prev, plan: "business" } : prev));

/** Só aceita caminhos internos (evita redireccionamentos abertos para outros sites). */
export const safeRedirect = (value: unknown, fallback = "/dashboard") =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : fallback;

/** Completar a conta no painel: nome e palavra-passe. */
export const updateAccountName = (name: string) =>
  store.set((prev) =>
    prev ? { ...prev, nameSet: true, user: { ...prev.user, name: name.trim() } } : prev,
  );
export const setAccountPassword = () =>
  store.set((prev) => (prev ? { ...prev, hasPassword: true } : prev));
