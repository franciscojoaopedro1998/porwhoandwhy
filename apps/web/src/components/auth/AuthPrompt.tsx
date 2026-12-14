import { Link, useRouterState } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useState } from "react";
import { Logo } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "#/components/ui/dialog";
import { readSession } from "#/features/session";
import { m } from "#/paraglide/messages";
import { OrDivider, SocialButtons } from "./SocialButtons";

export type AuthReason = "interest" | "save" | "apply" | "compose" | "unlock" | "follow";

const REASON = {
  interest: m.auth_prompt_interest,
  save: m.auth_prompt_save,
  apply: m.auth_prompt_apply,
  compose: m.auth_prompt_compose,
  unlock: m.auth_prompt_unlock,
  follow: m.auth_prompt_follow,
} satisfies Record<AuthReason, () => string>;

type Pending = { reason: AuthReason; then?: () => void };

const AuthPromptContext = createContext<(reason: AuthReason, then?: () => void) => boolean>(
  () => true,
);

/**
 * Como numa rede social: qualquer pessoa vê o feed, mas guardar, mostrar interesse, candidatar-se ou
 * desbloquear pede sessão. `requireAuth` devolve true se já houver sessão; senão abre este diálogo e,
 * depois de entrar, executa a acção pendente.
 */
export function AuthPromptProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const href = useRouterState({ select: (s) => s.location.href });

  const requireAuth = useCallback((reason: AuthReason, then?: () => void) => {
    if (readSession()) return true;
    setPending({ reason, then });
    return false;
  }, []);

  return (
    <AuthPromptContext.Provider value={requireAuth}>
      {children}
      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent className="max-w-sm gap-0 rounded-2xl p-7">
          <Logo className="text-sm" />
          <DialogTitle className="mt-6 font-heading text-2xl font-bold">
            {m.auth_prompt_title()}
          </DialogTitle>
          <DialogDescription className="mt-2">
            {pending && REASON[pending.reason]()}
          </DialogDescription>
          <div className="mt-6 flex flex-col gap-4">
            <SocialButtons
              onSignedIn={() => {
                const then = pending?.then;
                setPending(null);
                then?.();
              }}
            />
            <OrDivider />
            <Button asChild className="h-12 rounded-full" onClick={() => setPending(null)}>
              <Link to="/signup" search={{ redirect: href }}>
                <Mail /> {m.auth_with_email()}
              </Link>
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              {m.have_account()}{" "}
              <Link
                to="/login"
                search={{ redirect: href }}
                onClick={() => setPending(null)}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {m.nav_login()}
              </Link>
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </AuthPromptContext.Provider>
  );
}

export const useRequireAuth = () => useContext(AuthPromptContext);
