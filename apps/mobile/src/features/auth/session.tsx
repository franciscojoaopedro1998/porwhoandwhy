import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { storage } from "@/lib/storage";

/**
 * Sessão de demonstração guardada no dispositivo. A API e o Better Auth entram numa fase
 * seguinte (ADR 0006): os ecrãs só usam `useAuth`, por isso a troca fica isolada aqui.
 */

export type AuthProvider = "email" | "google" | "apple" | "tiktok";
export type AccountType = "person" | "organization";

export type Session = {
  user: { name: string; email: string; provider: AuthProvider };
  accountType: AccountType;
  organization?: string;
  hasPassword: boolean;
  since: string;
};

const SESSION_KEY = "pww.mobile.session.v1";
const ONBOARDED_KEY = "pww.mobile.onboarded.v1";

export const DEMO_ACCOUNT = {
  name: "Nzinga Domingos",
  email: "nzinga@exemplo.ao",
};

type AuthValue = {
  session: Session | null;
  ready: boolean;
  onboarded: boolean;
  signIn: (input?: {
    provider?: AuthProvider;
    name?: string;
    email?: string;
    accountType?: AccountType;
    hasPassword?: boolean;
  }) => Session;
  signUp: (input: {
    name: string;
    email: string;
    password: string;
    accountType: AccountType;
    organization?: string;
  }) => Session;
  signOut: () => void;
  completeOnboarding: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

/** Nome provisório a partir do e-mail ("ana.silva@…" → "Ana Silva"). */
export function nameFromEmail(email: string) {
  return (
    (email.split("@")[0] ?? "")
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ") || "Explorer"
  );
}

function parseSession(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const session = value as Partial<Session>;
    if (!session.user || typeof session.user.email !== "string") return null;
    return {
      user: {
        name: session.user.name || nameFromEmail(session.user.email),
        email: session.user.email,
        provider: session.user.provider ?? "email",
      },
      accountType: session.accountType === "organization" ? "organization" : "person",
      organization: typeof session.organization === "string" ? session.organization : undefined,
      hasPassword: session.hasPassword ?? true,
      since: session.since ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [onboarded, setOnboarded] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([storage.get(SESSION_KEY), storage.get(ONBOARDED_KEY)]).then(
      ([rawSession, rawOnboarded]) => {
        if (!active) return;
        setSession(parseSession(rawSession));
        setOnboarded(rawOnboarded === "1");
        setReady(true);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((next: Session) => {
    setSession(next);
    void storage.set(SESSION_KEY, JSON.stringify(next));
    return next;
  }, []);

  const signIn = useCallback<AuthValue["signIn"]>(
    (input = {}) => {
      const email = input.email?.trim() || DEMO_ACCOUNT.email;
      const next: Session = {
        user: {
          name: input.name?.trim() || nameFromEmail(email),
          email,
          provider: input.provider ?? "email",
        },
        accountType: input.accountType ?? "person",
        hasPassword: input.hasPassword ?? true,
        since: new Date().toISOString(),
      };
      return persist(next);
    },
    [persist],
  );

  const signUp = useCallback<AuthValue["signUp"]>(
    (input) => {
      const next: Session = {
        user: {
          name: input.name.trim() || nameFromEmail(input.email),
          email: input.email.trim(),
          provider: "email",
        },
        accountType: input.accountType,
        organization: input.organization?.trim() || undefined,
        hasPassword: input.password.length >= 8,
        since: new Date().toISOString(),
      };
      return persist(next);
    },
    [persist],
  );

  const signOut = useCallback(() => {
    setSession(null);
    void storage.remove(SESSION_KEY);
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
    void storage.set(ONBOARDED_KEY, "1");
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      session,
      ready,
      onboarded,
      signIn,
      signUp,
      signOut,
      completeOnboarding,
    }),
    [session, ready, onboarded, signIn, signUp, signOut, completeOnboarding],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth precisa de <AuthProvider>.");
  return value;
}
