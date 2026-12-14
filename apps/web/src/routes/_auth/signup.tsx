import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronRight,
  Loader2,
  Mail,
  Timer,
  UserRound,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { isEmail } from "#/components/auth/fields";
import { OrDivider, SocialButtons } from "#/components/auth/SocialButtons";
import { LegalDialog } from "#/components/legal/Legal";
import { Button } from "#/components/ui/button";
import { acceptDocument, type LegalDocument } from "#/features/account";
import { createOrganization } from "#/features/organization";
import { signIn } from "#/features/session";
import { m } from "#/paraglide/messages";

type Step = "type" | "person" | "organization";

/**
 * Criar conta em menos de 30 segundos: (1) pessoa ou organização → (2) entrar.
 * Nome, palavra-passe, tipo de organização, equipa… completam-se depois no painel.
 */
export const Route = createFileRoute("/_auth/signup")({
  component: Signup,
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; type?: "organization" } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
    type: search.type === "organization" ? "organization" : undefined,
  }),
});

const EASE = [0.22, 1, 0.36, 1] as const;

/** Aceitação por clique ("ao continuar, aceitas…"): regista versão e data de ambos os documentos. */
const recordConsent = () => {
  acceptDocument("terms");
  acceptDocument("privacy");
};

/** Nome provisório a partir do e-mail ("ana.silva@…" → "Ana Silva"); confirma-se depois no painel. */
const nameFromEmail = (email: string) =>
  (email.split("@")[0] ?? "")
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ") || "Explorer";

function ConsentNotice({ onOpen }: { onOpen: (doc: LegalDocument) => void }) {
  return (
    <p className="text-center text-xs leading-relaxed text-muted-foreground">
      {m.consent_prefix()}{" "}
      <button
        type="button"
        onClick={() => onOpen("terms")}
        className="font-medium text-foreground underline underline-offset-4"
      >
        {m.terms_link()}
      </button>{" "}
      {m.terms_and()}{" "}
      <button
        type="button"
        onClick={() => onOpen("privacy")}
        className="font-medium text-foreground underline underline-offset-4"
      >
        {m.privacy_link()}
      </button>
      .
    </p>
  );
}

function EmailForm({
  id,
  pending,
  placeholder,
  onSubmit,
}: {
  id: string;
  pending: boolean;
  placeholder: string;
  onSubmit: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const invalid = submitted && !isEmail(email);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        if (isEmail(email)) onSubmit(email);
      }}
    >
      <div className="flex gap-2">
        <label htmlFor={id} className="sr-only">
          {placeholder}
        </label>
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id={id}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={placeholder}
            aria-invalid={invalid}
            className="h-12 w-full rounded-full border bg-background pr-4 pl-11 text-base outline-none transition-colors focus:border-teal aria-invalid:border-destructive"
          />
        </div>
        <Button
          type="submit"
          className="size-12 shrink-0 rounded-full"
          disabled={pending}
          aria-label={m.continue()}
        >
          {pending ? <Loader2 className="animate-spin" /> : <ArrowRight />}
        </Button>
      </div>
      {invalid && <p className="mt-2 text-xs text-destructive">{m.error_email()}</p>}
    </form>
  );
}

function Signup() {
  const { redirect, type } = Route.useSearch();
  const navigate = useNavigate();
  const id = useId();
  const [step, setStep] = useState<Step>(type ?? "type");
  const [direction, setDirection] = useState(1);
  const [orgName, setOrgName] = useState("");
  const [orgTouched, setOrgTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const [reading, setReading] = useState<LegalDocument | null>(null);

  const go = (next: Step) => {
    setDirection(next === "type" ? -1 : 1);
    setStep(next);
  };
  const slide = {
    initial: { opacity: 0, x: direction * 40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: direction * -40 },
    transition: { duration: 0.35, ease: EASE },
  };

  return (
    <div className="mt-8 lg:mt-0">
      {/* Progresso: 2 passos */}
      <div className="mb-8 flex items-center gap-3">
        <AnimatePresence initial={false}>
          {step !== "type" && (
            <motion.button
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 36 }}
              exit={{ opacity: 0, width: 0 }}
              type="button"
              onClick={() => go("type")}
              className="flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-muted"
              aria-label={m.back()}
            >
              <ArrowLeft className="size-4" />
            </motion.button>
          )}
        </AnimatePresence>
        <div className="grid flex-1 grid-cols-2 gap-1.5">
          {[0, 1].map((i) => (
            <span key={`p-${i}`} className="h-1 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full bg-teal"
                initial={false}
                animate={{ width: (step === "type" ? 0 : 1) >= i ? "100%" : "0%" }}
                transition={{ duration: 0.4, ease: EASE }}
              />
            </span>
          ))}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
          <Timer className="size-3.5" /> {m.signup_fast()}
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === "type" && (
          <motion.div key="type" {...slide}>
            <h1 className="text-3xl font-bold">{m.signup_type_title()}</h1>
            <p className="mt-2 text-muted-foreground">{m.signup_type_subtitle()}</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    value: "person",
                    icon: UserRound,
                    title: m.account_person(),
                    body: m.account_person_hint(),
                  },
                  {
                    value: "organization",
                    icon: Building2,
                    title: m.account_organization(),
                    body: m.account_organization_hint(),
                  },
                ] as const
              ).map(({ value, icon: Icon, title, body }, i) => (
                <motion.button
                  key={value}
                  type="button"
                  onClick={() => go(value)}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.08, duration: 0.4, ease: EASE }}
                  whileHover={{ y: -4 }}
                  className="group flex flex-col rounded-2xl border bg-card p-5 text-left transition-colors hover:border-teal"
                >
                  <span
                    className={`flex size-11 items-center justify-center rounded-xl ${
                      value === "person" ? "bg-teal text-obsidian" : "bg-ink text-ink-foreground"
                    }`}
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="mt-5 font-heading text-lg font-bold">{title}</span>
                  <span className="mt-1 text-sm text-muted-foreground">{body}</span>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium">
                    {m.continue()}{" "}
                    <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {step === "person" && (
          <motion.div key="person" {...slide} className="flex flex-col gap-5">
            <div>
              <h1 className="text-3xl font-bold">{m.signup_person_title()}</h1>
              <p className="mt-2 text-muted-foreground">{m.signup_person_subtitle()}</p>
            </div>
            <SocialButtons
              onSignedIn={() => {
                recordConsent();
                void navigate({ to: "/welcome", search: { redirect } });
              }}
            />
            <OrDivider />
            <EmailForm
              id={`${id}-email`}
              pending={pending}
              placeholder={m.email_ph()}
              onSubmit={(email) => {
                setPending(true);
                setTimeout(() => {
                  recordConsent();
                  signIn("email", {
                    email,
                    name: nameFromEmail(email),
                    nameSet: false,
                    hasPassword: false,
                  });
                  toast.success(m.signup_email_toast());
                  void navigate({ to: "/welcome", search: { redirect } });
                }, 600);
              }}
            />
            <p className="-mt-1 text-xs text-muted-foreground">{m.signup_later_hint()}</p>
            <ConsentNotice onOpen={setReading} />
          </motion.div>
        )}

        {step === "organization" && (
          <motion.div key="organization" {...slide} className="flex flex-col gap-5">
            <div>
              <h1 className="text-3xl font-bold">{m.signup_org_title()}</h1>
              <p className="mt-2 text-muted-foreground">{m.signup_org_subtitle()}</p>
            </div>
            <div>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                onBlur={() => setOrgTouched(true)}
                placeholder={m.org_name_label()}
                aria-label={m.org_name_label()}
                aria-invalid={orgTouched && orgName.trim().length < 2}
                className="h-12 w-full rounded-full border bg-background px-5 text-base outline-none transition-colors focus:border-teal aria-invalid:border-destructive"
              />
              {orgTouched && orgName.trim().length < 2 && (
                <p className="mt-2 text-xs text-destructive">{m.error_org_name()}</p>
              )}
            </div>
            <EmailForm
              id={`${id}-org-email`}
              pending={pending}
              placeholder={m.org_admin_email()}
              onSubmit={(email) => {
                setOrgTouched(true);
                if (orgName.trim().length < 2) return;
                setPending(true);
                setTimeout(() => {
                  recordConsent();
                  const name = signIn("email", {
                    email,
                    name: nameFromEmail(email),
                    accountType: "organization",
                    nameSet: false,
                  });
                  // Tipo de organização, NIF, equipa e lugares completam-se depois no painel (Equipa).
                  createOrganization({
                    name: orgName.trim(),
                    kind: "research_company",
                    admin: { name, email },
                  });
                  toast.success(m.org_created_toast({ name: orgName.trim() }));
                  void navigate({ to: "/team" });
                }, 700);
              }}
            />
            <p className="-mt-1 text-xs text-muted-foreground">{m.signup_org_later_hint()}</p>
            <ConsentNotice onOpen={setReading} />
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        {m.have_account()}{" "}
        <Link
          to="/login"
          search={{ redirect }}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {m.nav_login()}
        </Link>
      </p>

      {reading && (
        <LegalDialog
          doc={reading}
          open
          onOpenChange={(open) => !open && setReading(null)}
          onAccepted={() => undefined}
        />
      )}
    </div>
  );
}
