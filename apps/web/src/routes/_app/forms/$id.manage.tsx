import {
  autoApproveAt,
  FORM_REJECTION_ALERT,
  formBudget,
  formRefund,
  minSeconds,
} from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Copy, KeyRound, Link2, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, Kicker, Ref } from "#/components/app/primitives";
import { AnswerView } from "#/components/forms/AnswerField";
import { Button } from "#/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "#/components/ui/dialog";
import { Switch } from "#/components/ui/switch";
import {
  closeForm,
  decideResponse,
  type FormResponse,
  type PaidForm,
  setFormShare,
  usePaidForms,
} from "#/features/paid-forms";
import { formStatusLabel, responseStatusLabel } from "#/lib/form-labels";
import { formatAOA, formatRelative } from "#/lib/format";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/forms/$id/manage")({ component: ManageForm });

const REASONS = ["nonsense", "attention", "too_fast", "duplicate"] as const;
type Reason = (typeof REASONS)[number];
const reasonLabel = (r: string) =>
  r === "auto"
    ? m.fm_auto()
    : ({
        nonsense: m.reason_nonsense,
        attention: m.reason_attention,
        too_fast: m.reason_too_fast,
        duplicate: m.reason_duplicate,
      }[r as Reason]?.() ?? r);

/** Quem publicou: revê as respostas (72 h), vê o dinheiro, fecha e partilha os resultados com código. */
function ManageForm() {
  const { id } = Route.useParams();
  const { getForm, responsesOf } = usePaidForms();
  const form = getForm(id);
  const [closing, setClosing] = useState(false);
  if (form?.owner !== "me") return <EmptyState title={m.res_not_found()} body="" />;

  const list = responsesOf(form.id);
  const approved = list.filter((r) => r.status === "approved").length;
  const pending = list.filter((r) => r.status === "pending").length;
  const rejected = list.filter((r) => r.status === "rejected").length;
  const { maxResponses } = formBudget(form.budget, form.reward);
  const money = formRefund(form.budget, form.reward, approved);
  const decided = approved + rejected;
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/forms/${form.id}`;

  return (
    <div className="flex flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link to="/forms">
          <ArrowLeft /> {m.forms_title()}
        </Link>
      </Button>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Kicker>
            <Ref value={form.code} className="text-teal-ink" /> · {formStatusLabel(form.status)} ·{" "}
            {m.forms_reward({ v: formatAOA(form.reward) })}
          </Kicker>
          <h1 className="mt-2 text-3xl font-bold">{form.title}</h1>
        </div>
        <div className="flex gap-2">
          {form.status === "published" && (
            <>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  void navigator.clipboard.writeText(
                    m.pub_share_msg({ v: formatAOA(form.reward), title: form.title, link }),
                  );
                  toast(m.pub_share());
                }}
              >
                <Link2 /> {m.pub_share()}
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => setClosing(true)}>
                {m.fm_close()}
              </Button>
            </>
          )}
        </div>
      </header>

      <dl className="grid grid-cols-2 overflow-hidden rounded-xl border sm:grid-cols-5">
        <Stat label={m.fm_approved()} value={`${approved}/${maxResponses}`} accent />
        <Stat label={m.fm_pending()} value={pending} />
        <Stat label={m.fm_rejected()} value={rejected} />
        <Stat label={m.fm_spent()} value={formatAOA(money.paid)} />
        <Stat label={m.fm_refund()} value={formatAOA(money.refund)} />
      </dl>

      {decided >= 3 && rejected / decided > FORM_REJECTION_ALERT && (
        <p className="rounded-lg border-l-2 border-amber-500 bg-amber-500/8 px-4 py-2 text-sm">
          {m.fm_rejection_alert()}
        </p>
      )}

      {form.status === "closed" ? (
        <SharePanel form={form} />
      ) : (
        <p className="text-sm text-muted-foreground">{m.share_needs_closed()}</p>
      )}

      <section className="flex flex-col gap-3">
        {list.length === 0 ? (
          <EmptyState title={m.res_none()} body={m.pub_rule_1()} />
        ) : (
          list.map((r, index) => <ResponseCard key={r.id} form={form} response={r} index={index} />)
        )}
      </section>

      <Dialog open={closing} onOpenChange={setClosing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.fm_close()}</DialogTitle>
            <DialogDescription>{m.fm_close_confirm()}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{m.fc_cancel()}</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                closeForm(form.id);
                setClosing(false);
              }}
            >
              {m.fm_close()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="border-r border-b p-4 last:border-r-0">
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </dt>
      <dd className={cn("mt-1 font-heading text-xl font-bold", accent && "text-teal-ink")}>
        {value}
      </dd>
    </div>
  );
}

function ResponseCard({
  form,
  response,
  index,
}: {
  form: PaidForm;
  response: FormResponse;
  index: number;
}) {
  const [rejecting, setRejecting] = useState(false);
  const fast = response.seconds < minSeconds(form.questions.length);
  return (
    <article className="rounded-xl border bg-card p-5">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono text-xs text-teal-ink">
          {String(index + 1).padStart(2, "0")}
        </span>
        <p className="font-medium">{response.respondent}</p>
        <span className="text-xs text-muted-foreground">
          {formatRelative(response.submittedAt)}
        </span>
        <span
          className={cn("font-mono text-xs", fast ? "text-destructive" : "text-muted-foreground")}
        >
          {fast ? m.fm_fast({ s: response.seconds }) : m.fm_seconds({ s: response.seconds })}
        </span>
        <span
          className={cn(
            "ml-auto rounded-full px-2.5 py-1 text-xs",
            response.status === "approved"
              ? "bg-teal/12 text-teal-ink"
              : response.status === "rejected"
                ? "bg-destructive/10 text-destructive"
                : "bg-muted text-muted-foreground",
          )}
        >
          {responseStatusLabel(response.status)}
          {response.reason && ` · ${reasonLabel(response.reason)}`}
        </span>
      </header>
      <dl className="mt-4 flex flex-col divide-y">
        {form.questions.map((q) => (
          <div
            key={q.id}
            className="grid gap-1 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4"
          >
            <dt className="text-sm text-muted-foreground">{q.title}</dt>
            <dd>
              <AnswerView question={q} value={response.answers[q.id]} />
            </dd>
          </div>
        ))}
      </dl>
      {response.status === "pending" && (
        <footer className="mt-4 flex flex-col gap-3 border-t pt-4">
          <p className="text-xs text-muted-foreground">
            {m.fm_auto_in({ when: formatRelative(autoApproveAt(response.submittedAt)) })}
          </p>
          {rejecting ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{m.fm_reason_title()}</span>
              {REASONS.map((reason) => (
                <Button
                  key={reason}
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => decideResponse(response.id, "rejected", reason)}
                >
                  {reasonLabel(reason)}
                </Button>
              ))}
              <Button variant="ghost" size="sm" onClick={() => setRejecting(false)}>
                {m.fc_cancel()}
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full" onClick={() => setRejecting(true)}>
                <X /> {m.fm_reject()}
              </Button>
              <Button
                className="rounded-full bg-teal text-obsidian hover:bg-teal/90"
                onClick={() => decideResponse(response.id, "approved")}
              >
                <Check /> {m.fm_approve()}
              </Button>
            </div>
          )}
        </footer>
      )}
    </article>
  );
}

/** Partilha dos resultados: só com o formulário fechado; quem tiver o código vê as respostas sem nomes. */
function SharePanel({ form }: { form: PaidForm }) {
  const code = form.share?.code;
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return (
    <section className="relative overflow-hidden rounded-2xl bg-obsidian p-6 text-white">
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-teal" />
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-heading text-lg font-bold">
          <KeyRound className="size-4 text-teal" /> {m.fs_title()}
        </p>
        <Switch
          checked={Boolean(code)}
          onCheckedChange={(on) => setFormShare(form.id, on)}
          aria-label={code ? m.share_off() : m.share_on()}
        />
      </div>
      <p className="mt-1 text-sm text-white/70">{m.fs_hint()}</p>
      {code && (
        <div className="mt-5 flex flex-col gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
              {m.share_code()}
            </p>
            <p className="mt-1 flex gap-2">
              <span className="sr-only">{code}</span>
              {[...code].map((digit, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="flex h-14 w-11 items-center justify-center rounded-lg border border-white/25 font-mono text-2xl"
                >
                  {digit}
                </span>
              ))}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              className="rounded-full bg-teal text-obsidian hover:bg-teal/90"
              onClick={() => {
                void navigator.clipboard.writeText(
                  m.fs_msg({ title: form.title, link: `${origin}/results`, form: form.code, code }),
                );
                toast(m.share_send());
              }}
            >
              <Copy /> {m.share_send()}
            </Button>
            <Button
              variant="outline"
              className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10"
              onClick={() => {
                if (window.confirm(m.share_new_confirm())) setFormShare(form.id, true);
              }}
            >
              <RefreshCw /> {m.share_new_code()}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
