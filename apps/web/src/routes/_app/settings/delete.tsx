import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Download,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import {
  cancelDeletion,
  DELETION_GRACE_DAYS,
  exportMyData,
  requestDeletion,
  useDeletionRequest,
} from "#/features/account";
import { signOut } from "#/features/session";
import { formatDate } from "#/lib/format";
import { m } from "#/paraglide/messages";

/**
 * Eliminação de conta (direito ao apagamento). A conta é desactivada logo; a eliminação definitiva
 * acontece após 30 dias, salvo cancelamento. Registos com obrigação legal são anonimizados.
 */
export const Route = createFileRoute("/_app/settings/delete")({ component: DeleteAccount });

const EASE = [0.22, 1, 0.36, 1] as const;

function DeleteAccount() {
  const id = useId();
  const navigate = useNavigate();
  const request = useDeletionRequest();
  const [reason, setReason] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [understood, setUnderstood] = useState(false);
  const word = m.delete_confirm_word();
  const ready = understood && confirmText.trim().toUpperCase() === word.toUpperCase();

  const removed = [
    m.delete_removed_1(),
    m.delete_removed_2(),
    m.delete_removed_3(),
    m.delete_removed_4(),
  ];
  const kept = [m.delete_kept_1(), m.delete_kept_2()];
  const reasons = [
    m.delete_reason_1(),
    m.delete_reason_2(),
    m.delete_reason_3(),
    m.delete_reason_4(),
  ];

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <Link
        to="/settings"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {m.nav_settings()}
      </Link>

      <AnimatePresence mode="wait">
        {request ? (
          <motion.section
            key="scheduled"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center rounded-2xl border bg-card p-8 text-center"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
              <Clock className="size-6" />
            </span>
            <h1 className="mt-5 text-2xl font-bold">{m.delete_scheduled_title()}</h1>
            <p className="mt-2 max-w-md text-muted-foreground">
              {m.delete_scheduled_body({
                date: formatDate(request.scheduledFor),
                days: String(DELETION_GRACE_DAYS),
              })}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <Button
                className="rounded-full"
                onClick={() => {
                  cancelDeletion();
                  toast.success(m.delete_cancelled_toast());
                }}
              >
                <RotateCcw /> {m.delete_cancel()}
              </Button>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  signOut();
                  void navigate({ to: "/" });
                }}
              >
                {m.nav_logout()}
              </Button>
            </div>
          </motion.section>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ease: EASE }}
            className="flex flex-col gap-6"
          >
            <header>
              <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle className="size-6" />
              </span>
              <h1 className="mt-4 text-3xl font-bold">{m.delete_title()}</h1>
              <p className="mt-2 text-muted-foreground">
                {m.delete_intro({ days: String(DELETION_GRACE_DAYS) })}
              </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border bg-card p-5">
                <h2 className="font-heading text-sm font-bold">{m.delete_removed_title()}</h2>
                <ul className="mt-3 flex flex-col gap-2 text-sm">
                  {removed.map((x) => (
                    <li key={x} className="flex gap-2">
                      <X className="mt-0.5 size-4 shrink-0 text-destructive" /> {x}
                    </li>
                  ))}
                </ul>
              </section>
              <section className="rounded-2xl border bg-card p-5">
                <h2 className="font-heading text-sm font-bold">{m.delete_kept_title()}</h2>
                <ul className="mt-3 flex flex-col gap-2 text-sm">
                  {kept.map((x) => (
                    <li key={x} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> {x}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="flex flex-col gap-3 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{m.delete_export_first()}</p>
                <p className="text-sm text-muted-foreground">{m.settings_export_hint()}</p>
              </div>
              <Button variant="outline" className="rounded-full" onClick={exportMyData}>
                <Download /> {m.settings_export_button()}
              </Button>
            </section>

            <form
              className="flex flex-col gap-5 rounded-2xl border border-destructive/30 p-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!ready) return;
                requestDeletion(reason || undefined);
                toast(m.delete_requested_toast());
              }}
            >
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-reason`}>
                  {m.delete_reason()} · {m.optional()}
                </Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id={`${id}-reason`} className="h-11 w-full">
                    <SelectValue placeholder={m.delete_reason_ph()} />
                  </SelectTrigger>
                  <SelectContent>
                    {reasons.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={understood}
                  onChange={(e) => setUnderstood(e.target.checked)}
                  className="mt-0.5 size-4 accent-[var(--pww-teal)]"
                />
                {m.delete_understand({ days: String(DELETION_GRACE_DAYS) })}
              </label>
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-confirm`}>{m.delete_type_to_confirm({ word })}</Label>
                <input
                  id={`${id}-confirm`}
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  autoComplete="off"
                  className="h-11 rounded-md border bg-background px-3 font-mono uppercase outline-none focus:border-destructive"
                />
              </div>
              <Button
                type="submit"
                variant="destructive"
                className="h-11 rounded-full"
                disabled={!ready}
              >
                <Trash2 /> {m.delete_button()}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
