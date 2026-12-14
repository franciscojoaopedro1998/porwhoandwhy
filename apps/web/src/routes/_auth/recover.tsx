import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { AuthField, isEmail } from "#/components/auth/fields";
import { Button } from "#/components/ui/button";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_auth/recover")({ component: Recover });

function Recover() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [state, setState] = useState<"form" | "pending" | "sent">("form");
  const error = !isEmail(email) ? m.error_email() : undefined;

  return (
    <div className="mt-8 lg:mt-0">
      <AnimatePresence mode="wait">
        {state === "sent" ? (
          <motion.div key="sent" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <span className="flex size-14 items-center justify-center rounded-full bg-teal text-obsidian">
              <MailCheck className="size-6" />
            </span>
            <h1 className="mt-6 text-3xl font-bold">{m.recover_title()}</h1>
            <p className="mt-3 text-muted-foreground">{m.recover_sent()}</p>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0, y: -12 }}>
            <h1 className="text-3xl font-bold">{m.recover_title()}</h1>
            <p className="mt-2 text-muted-foreground">{m.recover_subtitle()}</p>
            <form
              noValidate
              className="mt-8 flex flex-col gap-5"
              onSubmit={(event) => {
                event.preventDefault();
                setSubmitted(true);
                if (error) return;
                setState("pending");
                // Resposta igual exista ou não a conta (não revela que e-mails estão registados).
                setTimeout(() => setState("sent"), 800);
              }}
            >
              <AuthField
                id={`${id}-email`}
                label={m.email_label()}
                type="email"
                autoComplete="email"
                placeholder={m.email_ph()}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={submitted ? error : undefined}
              />
              <Button
                type="submit"
                className="h-12 rounded-full text-base"
                disabled={state === "pending"}
              >
                {state === "pending" && <Loader2 className="animate-spin" />} {m.recover_submit()}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <Link
        to="/login"
        className="mt-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {m.back_to_login()}
      </Link>
    </div>
  );
}
