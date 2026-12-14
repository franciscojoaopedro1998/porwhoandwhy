import {
  budgetFor,
  FORM_LONG_QUESTIONS,
  FORM_MAX_RESPONDENTS,
  formBudget,
  formMinReward,
  PaidFormPublish,
} from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EmptyState, Kicker, Ref } from "#/components/app/primitives";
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
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import { publishForm, saveFormDraft, usePaidForms } from "#/features/paid-forms";
import { formatAOA } from "#/lib/format";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/forms/$id/publish")({ component: PublishForm });

const digits = (text: string) => {
  const n = Number.parseInt(text.replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};

/** Quantas pessoas e quanto cada uma recebe: a plataforma calcula o total com a taxa. */
function PublishForm() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { getForm } = usePaidForms();
  const form = getForm(id);
  const min = formMinReward(form?.questions.length ?? 0);
  const [people, setPeople] = useState(form?.respondents ?? 20);
  const [reward, setReward] = useState(form ? Math.max(form.reward, min) : min);
  const [confirming, setConfirming] = useState(false);
  const hydrated = useRef(Boolean(form));

  useEffect(() => {
    if (hydrated.current || !form) return;
    hydrated.current = true;
    setPeople(form.respondents);
    setReward(Math.max(form.reward, formMinReward(form.questions.length)));
  }, [form]);

  if (!form) return <EmptyState title={m.res_not_found()} body="" />;

  const budget = budgetFor(people, reward);
  const { fee, maxResponses, leftover } = formBudget(budget, reward);
  const check = PaidFormPublish.safeParse({ ...form, respondents: people, reward, budget });
  const rewardLow = reward < min;

  const remember = (change: { respondents?: number; reward?: number }) => {
    if (form.status === "draft") saveFormDraft(change, form.id);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
        <Link to="/forms/$id/edit" params={{ id }}>
          <ArrowLeft /> {form.title}
        </Link>
      </Button>
      <header>
        <Kicker>
          <Ref value={form.code} className="text-teal-ink" />
        </Kicker>
        <h1 className="mt-2 text-3xl font-bold">{m.pub_title()}</h1>
        <p className="mt-1 text-muted-foreground">
          {m.forms_questions({ n: form.questions.length })}
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="people">{m.pub_people()}</Label>
          <Input
            id="people"
            inputMode="numeric"
            value={people || ""}
            onChange={(e) => {
              const n = Math.min(FORM_MAX_RESPONDENTS, digits(e.target.value));
              setPeople(n);
              remember({ respondents: n });
            }}
            className="h-14 font-heading text-2xl font-bold"
          />
          <p className="text-xs text-muted-foreground">
            {m.pub_people_max({ n: FORM_MAX_RESPONDENTS })}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="reward">{m.pub_reward()}</Label>
          <Input
            id="reward"
            inputMode="numeric"
            value={reward || ""}
            aria-invalid={rewardLow}
            onChange={(e) => {
              const n = digits(e.target.value);
              setReward(n);
              remember({ reward: n });
            }}
            className="h-14 font-heading text-2xl font-bold"
          />
          <p className={rewardLow ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
            {form.questions.length > FORM_LONG_QUESTIONS
              ? m.pub_reward_long({ v: formatAOA(min) })
              : m.pub_reward_min({ v: formatAOA(min) })}
          </p>
        </div>
      </div>

      <section className="relative overflow-hidden rounded-2xl bg-obsidian p-6 text-white">
        <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-teal" />
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
          {m.pub_total()}
        </p>
        <p className="mt-1 font-heading text-5xl font-extrabold tracking-tight">
          {formatAOA(budget)}
        </p>
        <dl className="mt-5 flex flex-col gap-2 border-t border-dashed border-white/25 pt-4 text-sm">
          <Row
            label={m.pub_people_line({ n: people, v: formatAOA(reward) })}
            value={formatAOA(people * reward)}
          />
          <Row label={m.pub_fee()} value={formatAOA(fee)} />
          <Row label={m.pub_max()} value={String(maxResponses)} />
          {leftover > 0 && <Row label={m.pub_leftover()} value={formatAOA(leftover)} />}
        </dl>
      </section>

      <section className="rounded-xl border p-5">
        <p className="flex items-center gap-2 font-heading font-bold">
          <ShieldCheck className="size-4 text-teal-ink" /> {m.pub_rules_title()}
        </p>
        <ol className="mt-3 flex list-decimal flex-col gap-1.5 pl-5 text-sm text-muted-foreground">
          <li>{m.pub_rule_1()}</li>
          <li>{m.pub_rule_2()}</li>
          <li>{m.pub_rule_4()}</li>
        </ol>
      </section>

      <p className="rounded-lg border-l-2 border-teal bg-teal/6 px-4 py-2 text-sm text-muted-foreground">
        {m.demo_mode_hint()}
      </p>

      {!check.success && people > 0 && reward > 0 && !rewardLow && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {m.pub_invalid()}
        </p>
      )}

      <Button
        size="lg"
        className="h-12 rounded-full bg-teal text-obsidian hover:bg-teal/90"
        disabled={!check.success || form.status !== "draft"}
        onClick={() => setConfirming(true)}
      >
        <ShieldCheck /> {m.pub_pay({ v: formatAOA(budget) })}
      </Button>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.pub_pay({ v: formatAOA(budget) })}</DialogTitle>
            <DialogDescription>{m.demo_mode_hint()}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{m.fc_cancel()}</Button>
            </DialogClose>
            <Button
              onClick={() => {
                publishForm(form.id, people, reward);
                toast.success(m.pub_done());
                void navigate({ to: "/forms/$id/manage", params: { id: form.id } });
              }}
            >
              <Check /> {m.id_confirm()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-white/70">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
