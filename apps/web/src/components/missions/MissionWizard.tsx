import {
  addDays,
  DISCOVERY_CATEGORIES,
  MISSION_AUDIENCES,
  MISSION_MAX_DELIVERABLES,
  MISSION_MAX_REQUIREMENTS,
  MISSION_MAX_SLOTS,
  MISSION_MIN_PER_SLOT,
  type MissionAudience,
  type MissionIssue,
  missionBudgetFor,
  missionDays,
  missionIssues,
  missionPayout,
  type QuestionType,
  todayInLuanda,
} from "@pww/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Ref } from "#/components/app/primitives";
import { cleanQuestion, isQuestionValid, QuestionEditor } from "#/components/forms/QuestionEditor";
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
import { Textarea } from "#/components/ui/textarea";
import {
  emptyMission,
  type OrgMission,
  publishMission,
  removeMissionDraft,
  saveMissionDraft,
  useOrgMissions,
} from "#/features/org-missions";
import { newQuestion } from "#/features/paid-forms";
import { useSession } from "#/features/session";
import { formatAOA, formatDate } from "#/lib/format";
import { categoryLabel } from "#/lib/labels";
import { audienceHint, audienceLabel, issueLabel } from "#/lib/mission-labels";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

const STEPS = [m.mc_s1, m.mc_s2, m.mc_s3, m.mc_s4, m.mc_s5];
const REGIONS = ["Luanda", "Benguela", "Huíla", "Huambo", "Malanje", "Cabinda", "Uíge", "Namibe"];
const DURATIONS = [3, 7, 14, 30];
const SUGGESTIONS: Array<[() => string, QuestionType]> = [
  [m.sug_d_photo, "photo"],
  [m.sug_d_location, "short_text"],
  [m.sug_d_price, "number"],
  [m.sug_d_contact_ok, "yes_no"],
  [m.sug_d_report, "long_text"],
];
const ISSUE_STEP: Record<MissionIssue, number> = {
  title: 0,
  objective: 0,
  region: 0,
  forbidden: 0,
  deliverables: 2,
  start_past: 3,
  end_before_start: 3,
  too_long: 3,
  per_slot_min: 4,
};

type Draft = Omit<OrgMission, "id">;

const digits = (text: string) => {
  const n = Number.parseInt(text.replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};
const day = (date: string) => formatDate(`${date}T12:00:00Z`);
function nextMonday(today: string) {
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  return addDays(today, (8 - weekday) % 7 || 7);
}

/**
 * Criar missão (ADR 0014): pedido, quem e quantos, entregas, prazo e pagamento.
 * No ecrã largo, o recibo acompanha cada passo; o rascunho grava-se sozinho.
 */
export function MissionWizard({ id: routeId }: { id?: string }) {
  const navigate = useNavigate();
  const session = useSession();
  const { getMission } = useOrgMissions();
  const [missionId, setMissionId] = useState(routeId);
  const existing = missionId ? getMission(missionId) : undefined;
  const organization = session?.user.name ?? "";
  const [draft, setDraft] = useState<Draft>(() => strip(existing) ?? emptyMission(organization));
  const [step, setStep] = useState(0);
  const [perSlot, setPerSlot] = useState(() =>
    existing ? missionPayout(existing.budget, existing.slots).perSlot : 0,
  );
  const [requirement, setRequirement] = useState("");
  const [showIssues, setShowIssues] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [paying, setPaying] = useState(false);
  const dirty = useRef(false);
  const hydrated = useRef(Boolean(existing) || !routeId);

  useEffect(() => {
    if (hydrated.current || !existing) return;
    hydrated.current = true;
    setDraft(strip(existing) as Draft);
    setPerSlot(missionPayout(existing.budget, existing.slots).perSlot);
  }, [existing]);

  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(() => {
      const id = saveMissionDraft(
        { ...draft, organization: draft.organization || organization },
        missionId,
      );
      // Em /missions/new o endereço fica igual (mudar de rota remontava o ecrã a meio da escrita);
      // o rascunho aparece em "As minhas missões".
      if (!missionId) setMissionId(id);
      setSavedAt(Date.now());
    }, 500);
    return () => clearTimeout(timer);
  }, [draft, missionId, organization]);

  if (existing && existing.status !== "draft") {
    return (
      <Button asChild className="w-fit rounded-full">
        <Link to="/missions/$id" params={{ id: existing.id }}>
          {m.md_track()} <ArrowRight />
        </Link>
      </Button>
    );
  }

  const update = (change: Partial<Draft>) => {
    dirty.current = true;
    setDraft((prev) => ({ ...prev, ...change }));
  };
  const today = todayInLuanda();
  const days = missionDays(draft.startsOn, draft.endsOn);
  const payout = missionPayout(draft.budget, draft.slots);
  const min = MISSION_MIN_PER_SLOT[draft.audience];
  const issues = missionIssues({ ...draft, id: missionId ?? "new" }, today);
  const deliverablesOk = draft.deliverables.every(isQuestionValid);
  const stepIssues = issues.filter((issue) => ISSUE_STEP[issue] === step);
  const issueText = (issue: MissionIssue) => issueLabel(issue, formatAOA(min));

  const setSlots = (value: number) => {
    const slots = Math.max(1, Math.min(MISSION_MAX_SLOTS, value));
    update(
      draft.paymentMode === "per_slot"
        ? { slots, budget: missionBudgetFor(slots, perSlot) }
        : { slots },
    );
  };
  const addRequirement = () => {
    const value = requirement.trim();
    if (value.length >= 2 && !draft.requirements.includes(value)) {
      update({ requirements: [...draft.requirements, value] });
    }
    setRequirement("");
  };
  const go = (target: number) => {
    setShowIssues(true);
    setStep(Math.max(0, Math.min(STEPS.length - 1, target)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const pay = () => {
    setShowIssues(true);
    const first = issues[0];
    if (first !== undefined || !deliverablesOk) {
      go(first !== undefined ? ISSUE_STEP[first] : 2);
      return;
    }
    setPaying(true);
  };
  const confirmPay = () => {
    const id = saveMissionDraft(
      {
        ...draft,
        organization: draft.organization || organization,
        deliverables: draft.deliverables.map(cleanQuestion),
      },
      missionId,
    );
    dirty.current = false;
    publishMission(id);
    toast.success(m.om_status_published());
    void navigate({ to: "/missions/$id", params: { id } });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/missions">
            <ArrowLeft /> {m.nav_missions()}
          </Link>
        </Button>
        <span className="font-mono text-[11px] text-muted-foreground">
          <Ref value={draft.ref} />
          {savedAt && ` · ${m.mc_saved()}`}
        </span>
      </div>

      <nav
        aria-label={m.mc_step({ n: step + 1, total: STEPS.length })}
        className="grid grid-cols-5 gap-1.5"
      >
        {STEPS.map((label, index) => (
          <button
            key={label()}
            type="button"
            onClick={() => go(index)}
            aria-current={index === step ? "step" : undefined}
            className="group flex flex-col gap-2 pt-1 text-left"
          >
            <span
              className={cn("h-1 rounded-full", index <= step ? "bg-foreground" : "bg-border")}
            />
            <span
              className={cn(
                "hidden text-xs sm:block",
                index === step
                  ? "font-medium text-foreground"
                  : "text-muted-foreground group-hover:text-foreground",
              )}
            >
              {String(index + 1).padStart(2, "0")} · {label()}
            </span>
          </button>
        ))}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <header>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
              {m.mc_step({ n: step + 1, total: STEPS.length })}
            </p>
            <h1 className="mt-1 text-3xl font-bold">{STEPS[step]?.()}</h1>
          </header>

          {step === 0 && (
            <>
              <Field label={m.mc_title()} htmlFor="mc-title">
                <Input
                  id="mc-title"
                  value={draft.title}
                  onChange={(e) => update({ title: e.target.value })}
                  placeholder={m.mc_title_ph()}
                  maxLength={160}
                  className="h-12 font-heading text-lg font-bold"
                />
              </Field>
              <Field label={m.mc_objective()} htmlFor="mc-objective">
                <Textarea
                  id="mc-objective"
                  value={draft.objective}
                  onChange={(e) => update({ objective: e.target.value })}
                  placeholder={m.mc_objective_ph()}
                  maxLength={2000}
                  rows={5}
                />
              </Field>
              <Field label={m.mc_category()}>
                <Chips>
                  {DISCOVERY_CATEGORIES.map((category) => (
                    <Chip
                      key={category}
                      active={draft.category === category}
                      onClick={() => update({ category })}
                    >
                      {categoryLabel(category)}
                    </Chip>
                  ))}
                </Chips>
              </Field>
              <Field label={m.mc_mode()}>
                <Segment
                  value={draft.fieldwork ? "field" : "remote"}
                  options={[
                    ["field", m.mc_field()],
                    ["remote", m.mc_remote()],
                  ]}
                  onChange={(v) => update({ fieldwork: v === "field" })}
                />
              </Field>
              <Field label={m.mc_region()} htmlFor="mc-region">
                <Input
                  id="mc-region"
                  value={draft.region}
                  onChange={(e) => update({ region: e.target.value })}
                  placeholder={m.mc_region_ph()}
                  maxLength={80}
                />
                <Chips>
                  {REGIONS.map((region) => (
                    <Chip
                      key={region}
                      active={draft.region === region}
                      onClick={() => update({ region })}
                    >
                      {region}
                    </Chip>
                  ))}
                </Chips>
              </Field>
            </>
          )}

          {step === 1 && (
            <>
              <Field label={m.mc_audience()}>
                <div className="grid gap-2 sm:grid-cols-3">
                  {MISSION_AUDIENCES.map((audience: MissionAudience) => {
                    const active = draft.audience === audience;
                    return (
                      <button
                        key={audience}
                        type="button"
                        aria-pressed={active}
                        onClick={() => update({ audience })}
                        className={cn(
                          "flex flex-col gap-1 rounded-xl border-2 p-4 text-left transition-colors",
                          active
                            ? "border-foreground bg-foreground text-background"
                            : "hover:border-foreground/40",
                        )}
                      >
                        <span className="flex items-center justify-between font-heading font-bold">
                          {audienceLabel(audience)}
                          <span
                            className={cn(
                              "size-4 rounded-full border-2",
                              active ? "border-teal bg-teal" : "border-muted-foreground",
                            )}
                          />
                        </span>
                        <span
                          className={cn(
                            "text-xs",
                            active ? "text-background/70" : "text-muted-foreground",
                          )}
                        >
                          {audienceHint(audience)}
                        </span>
                        <span
                          className={cn(
                            "mt-1 font-mono text-[11px]",
                            active ? "text-teal" : "text-teal-ink",
                          )}
                        >
                          {m.mc_min({ v: formatAOA(MISSION_MIN_PER_SLOT[audience]) })}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Field>
              <Field label={m.mc_slots()} hint={m.mc_slots_hint()} htmlFor="mc-slots">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-12 rounded-full"
                    aria-label={m.mc_slots_dec()}
                    onClick={() => setSlots(draft.slots - 1)}
                  >
                    <Minus />
                  </Button>
                  <Input
                    id="mc-slots"
                    inputMode="numeric"
                    value={draft.slots}
                    onChange={(e) => setSlots(digits(e.target.value))}
                    className="h-14 max-w-32 text-center font-heading text-3xl font-extrabold"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-12 rounded-full"
                    aria-label={m.mc_slots_inc()}
                    onClick={() => setSlots(draft.slots + 1)}
                  >
                    <Plus />
                  </Button>
                </div>
              </Field>
              <Field label={m.mc_requirements()} htmlFor="mc-req">
                {draft.requirements.length > 0 && (
                  <ol className="flex flex-col divide-y rounded-xl border">
                    {draft.requirements.map((item, index) => (
                      <li key={item} className="flex items-center gap-3 px-4 py-2.5">
                        <span className="font-mono text-xs text-teal-ink">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1 text-sm">{item}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={m.mc_remove()}
                          onClick={() =>
                            update({ requirements: draft.requirements.filter((r) => r !== item) })
                          }
                        >
                          <X />
                        </Button>
                      </li>
                    ))}
                  </ol>
                )}
                {draft.requirements.length < MISSION_MAX_REQUIREMENTS && (
                  <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      addRequirement();
                    }}
                  >
                    <Input
                      id="mc-req"
                      value={requirement}
                      onChange={(e) => setRequirement(e.target.value)}
                      placeholder={m.mc_requirement_ph()}
                      maxLength={160}
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      disabled={requirement.trim().length < 2}
                    >
                      <Plus /> {m.mc_add()}
                    </Button>
                  </form>
                )}
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-muted-foreground">{m.mc_deliverables_hint()}</p>
              <ol className="flex flex-col gap-3">
                {draft.deliverables.map((q, index) => (
                  <li key={q.id}>
                    <QuestionEditor
                      index={index}
                      total={draft.deliverables.length}
                      value={q}
                      placeholder={m.mc_deliverable_ph()}
                      invalid={showIssues && !isQuestionValid(q)}
                      onChange={(change) =>
                        update({
                          deliverables: draft.deliverables.map((item) =>
                            item.id === q.id ? { ...item, ...change } : item,
                          ),
                        })
                      }
                      onRemove={() =>
                        update({
                          deliverables: draft.deliverables.filter((item) => item.id !== q.id),
                        })
                      }
                    />
                  </li>
                ))}
              </ol>
              {draft.deliverables.length < MISSION_MAX_DELIVERABLES && (
                <div className="flex flex-col gap-3 rounded-xl border border-dashed p-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-fit rounded-full"
                    onClick={() =>
                      update({ deliverables: [...draft.deliverables, newQuestion("long_text")] })
                    }
                  >
                    <Plus /> {m.mc_add_deliverable()}
                  </Button>
                  <p className="text-xs text-muted-foreground">{m.mc_suggestions()}</p>
                  <Chips>
                    {SUGGESTIONS.filter(
                      ([label]) => !draft.deliverables.some((q) => q.title === label()),
                    ).map(([label, type]) => (
                      <Chip
                        key={label()}
                        onClick={() =>
                          update({
                            deliverables: [
                              ...draft.deliverables,
                              { ...newQuestion(type), title: label() },
                            ],
                          })
                        }
                      >
                        <Plus className="size-3" /> {label()}
                      </Chip>
                    ))}
                  </Chips>
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <Field label={m.mc_start()}>
                <Chips>
                  {(
                    [
                      [m.mc_today(), today],
                      [m.mc_tomorrow(), addDays(today, 1)],
                      [m.mc_next_monday(), nextMonday(today)],
                    ] as const
                  ).map(([label, date]) => (
                    <Chip
                      key={label}
                      active={draft.startsOn === date}
                      onClick={() =>
                        update({ startsOn: date, endsOn: addDays(date, Math.max(days, 1) - 1) })
                      }
                    >
                      {label} · {day(date)}
                    </Chip>
                  ))}
                </Chips>
                <Input
                  type="date"
                  min={today}
                  value={draft.startsOn}
                  aria-label={m.mc_start()}
                  onChange={(e) =>
                    e.target.value &&
                    update({
                      startsOn: e.target.value,
                      endsOn: addDays(e.target.value, Math.max(days, 1) - 1),
                    })
                  }
                  className="max-w-52"
                />
              </Field>
              <Field label={m.mc_duration()}>
                <Chips>
                  {DURATIONS.map((n) => (
                    <Chip
                      key={n}
                      active={days === n}
                      onClick={() => update({ endsOn: addDays(draft.startsOn, n - 1) })}
                    >
                      {m.mc_days({ n })}
                    </Chip>
                  ))}
                </Chips>
                <Input
                  type="date"
                  min={draft.startsOn}
                  value={draft.endsOn}
                  aria-label={m.md_period()}
                  onChange={(e) => e.target.value && update({ endsOn: e.target.value })}
                  className="max-w-52"
                />
              </Field>
              <p className="rounded-xl border-2 border-foreground p-4 font-heading text-xl font-bold">
                {m.mc_period({ from: day(draft.startsOn), to: day(draft.endsOn), n: days })}
              </p>
            </>
          )}

          {step === 4 && (
            <>
              <Field label={m.mc_pay_mode()}>
                <Segment
                  value={draft.paymentMode}
                  options={[
                    ["total", m.mc_pay_total()],
                    ["per_slot", m.mc_pay_per_slot()],
                  ]}
                  onChange={(paymentMode) => {
                    setPerSlot(payout.perSlot);
                    update({ paymentMode });
                  }}
                />
              </Field>
              {draft.paymentMode === "total" ? (
                <Field
                  label={m.mc_total()}
                  hint={m.mc_min({ v: formatAOA(min) })}
                  htmlFor="mc-budget"
                >
                  <Input
                    id="mc-budget"
                    inputMode="numeric"
                    value={draft.budget || ""}
                    onChange={(e) => update({ budget: digits(e.target.value) })}
                    className="h-14 font-heading text-2xl font-bold"
                  />
                </Field>
              ) : (
                <Field
                  label={m.mc_per_slot()}
                  hint={m.mc_min({ v: formatAOA(min) })}
                  htmlFor="mc-per-slot"
                >
                  <Input
                    id="mc-per-slot"
                    inputMode="numeric"
                    value={perSlot || ""}
                    onChange={(e) => {
                      const each = digits(e.target.value);
                      setPerSlot(each);
                      update({ budget: missionBudgetFor(draft.slots, each) });
                    }}
                    className="h-14 font-heading text-2xl font-bold"
                  />
                </Field>
              )}
              {showIssues && issues.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/40 bg-destructive/5 p-4"
                >
                  <p className="text-sm font-medium text-destructive">{m.mc_fix()}</p>
                  <ul className="mt-2 flex flex-col gap-1">
                    {issues.map((issue) => (
                      <li key={issue}>
                        <button
                          type="button"
                          className="text-left text-sm text-destructive underline-offset-2 hover:underline"
                          onClick={() => go(ISSUE_STEP[issue])}
                        >
                          {issueText(issue)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="rounded-lg border-l-2 border-teal bg-teal/6 px-4 py-2 text-sm text-muted-foreground">
                {m.demo_mode_hint()}
              </p>
            </>
          )}

          {showIssues && step < 4 && stepIssues.length > 0 && (
            <ul role="alert" className="flex flex-col gap-1">
              {stepIssues.map((issue) => (
                <li key={issue} className="text-sm font-medium text-destructive">
                  {issueText(issue)}
                </li>
              ))}
            </ul>
          )}

          <div className="sticky bottom-20 z-10 flex items-center gap-2 rounded-full border bg-background/95 p-2 shadow-lg backdrop-blur lg:bottom-4">
            {step > 0 ? (
              <Button
                type="button"
                variant="ghost"
                className="rounded-full"
                onClick={() => go(step - 1)}
              >
                <ArrowLeft /> {m.back()}
              </Button>
            ) : missionId ? (
              <Button
                type="button"
                variant="ghost"
                className="rounded-full"
                onClick={() => {
                  removeMissionDraft(missionId);
                  void navigate({ to: "/missions" });
                }}
              >
                <Trash2 /> {m.mc_remove()}
              </Button>
            ) : null}
            <div className="flex-1" />
            {step < STEPS.length - 1 ? (
              <Button type="button" className="rounded-full" onClick={() => go(step + 1)}>
                {step === STEPS.length - 2 ? m.mc_review() : m.mc_next()} <ArrowRight />
              </Button>
            ) : (
              <Button
                type="button"
                className="rounded-full bg-teal text-obsidian hover:bg-teal/90"
                onClick={pay}
              >
                <ShieldCheck /> {m.mc_pay({ v: formatAOA(payout.total) })}
              </Button>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Receipt draft={draft} days={days} payout={payout} />
        </aside>
      </div>

      <Dialog open={paying} onOpenChange={setPaying}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.mc_pay({ v: formatAOA(payout.total) })}</DialogTitle>
            <DialogDescription>{m.demo_mode_hint()}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{m.fc_cancel()}</Button>
            </DialogClose>
            <Button onClick={confirmPay}>
              <Check /> {m.id_confirm()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const strip = (mission: OrgMission | undefined): Draft | undefined => {
  if (!mission) return undefined;
  const { id: _id, ...rest } = mission;
  return rest;
};

/** Recibo vivo: a empresa vê sempre quanto paga, a taxa e quanto recebe cada vaga. */
function Receipt({
  draft,
  days,
  payout,
}: {
  draft: Draft;
  days: number;
  payout: ReturnType<typeof missionPayout>;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-obsidian p-6 text-white">
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-teal" />
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
        {m.mission_per_slot()}
      </p>
      <p className="mt-1 font-heading text-4xl font-extrabold tracking-tight">
        {formatAOA(payout.perSlot)}
      </p>
      <dl className="mt-5 flex flex-col gap-2 border-t border-dashed border-white/25 pt-4 text-sm">
        <Line
          label={m.mc_receipt_line({ n: draft.slots, v: formatAOA(payout.perSlot) })}
          value={formatAOA(payout.perSlot * draft.slots)}
        />
        <Line label={m.pub_fee()} value={formatAOA(payout.fee)} />
        {payout.leftover > 0 && (
          <Line label={m.pub_leftover()} value={formatAOA(payout.leftover)} />
        )}
        <Line label={m.pub_total()} value={formatAOA(payout.total)} strong />
      </dl>
      <dl className="mt-5 flex flex-col gap-2 border-t border-white/15 pt-4 text-sm">
        <Line label={m.mc_title()} value={draft.title || "—"} />
        <Line label={m.mc_audience()} value={audienceLabel(draft.audience)} />
        <Line label={m.tr_slots()} value={String(draft.slots)} />
        <Line
          label={m.md_period()}
          value={`${day(draft.startsOn)} → ${day(draft.endsOn)} · ${m.mc_days({ n: days })}`}
        />
        <Line label={m.as_answers()} value={String(draft.deliverables.length)} />
      </dl>
    </section>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-white/65">{label}</dt>
      <dd className={cn("text-right", strong ? "font-heading text-base font-bold" : "font-mono")}>
        {value}
      </dd>
    </div>
  );
}

function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      {htmlFor ? (
        <Label htmlFor={htmlFor}>{label}</Label>
      ) : (
        <p className="text-sm font-medium">{label}</p>
      )}
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Chips({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors",
        active ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
      )}
    >
      {children}
    </button>
  );
}

function Segment<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<[T, string]>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex w-full max-w-md overflow-hidden rounded-full border-2 border-foreground">
      {options.map(([option, label]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            "min-h-11 flex-1 text-sm font-medium",
            value === option && "bg-foreground text-background",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
