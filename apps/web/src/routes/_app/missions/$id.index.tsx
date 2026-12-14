import { assignmentProgress, canAcceptMission, missionDays, missionPayout } from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Pencil, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { CategoryTag, EmptyState, Kicker, Ref } from "#/components/app/primitives";
import { typeLabel } from "#/components/forms/QuestionEditor";
import { Numbered, Section } from "#/components/missions/parts";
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
import {
  acceptMission,
  closeMission,
  type OrgMission,
  useOrgMissions,
} from "#/features/org-missions";
import { useSession } from "#/features/session";
import { formatAOA, formatDate, formatRelative } from "#/lib/format";
import {
  assignmentStatusLabel,
  assignmentTone,
  audienceLabel,
  missionStatusLabel,
} from "#/lib/mission-labels";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/missions/$id/")({ component: MissionPage });

const day = (date: string) => formatDate(`${date}T12:00:00Z`);

function MissionPage() {
  const { id } = Route.useParams();
  const { getMission } = useOrgMissions();
  const mission = getMission(id);
  if (!mission) return <EmptyState title={m.mission_empty()} body="" />;
  return mission.owner === "me" ? (
    <TrackMission mission={mission} />
  ) : (
    <MissionDetail mission={mission} />
  );
}

function Back() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
      <Link to="/missions">
        <ArrowLeft /> {m.nav_missions()}
      </Link>
    </Button>
  );
}

/** Quem procura trabalho: lê o pedido, compromete-se e aceita uma vaga (cria a correspondência). */
function MissionDetail({ mission }: { mission: OrgMission }) {
  const navigate = useNavigate();
  const session = useSession();
  const { takenOf, myAssignmentFor } = useOrgMissions();
  const [committed, setCommitted] = useState(false);
  const accountType = session?.accountType ?? "person";
  const taken = takenOf(mission);
  const mine = myAssignmentFor(mission.id);
  const { perSlot } = missionPayout(mission.budget, mission.slots);
  const verdict = canAcceptMission({
    status: mission.status,
    audience: mission.audience,
    accountType,
    endsOn: mission.endsOn,
    slots: mission.slots,
    taken,
  });
  const blocked =
    verdict === "audience"
      ? mission.audience === "organizations"
        ? m.md_block_organization()
        : m.md_block_person()
      : verdict === "full"
        ? m.md_block_full()
        : verdict === "expired"
          ? m.md_block_expired()
          : m.md_block_closed();

  const accept = () => {
    const name = session?.user.name || m.nav_profile();
    const assignmentId = acceptMission(mission, taken, name, accountType);
    if (assignmentId) void navigate({ to: "/missions/a/$id", params: { id: assignmentId } });
  };

  return (
    <div className="flex flex-col gap-6">
      <Back />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="flex min-w-0 flex-col gap-6">
          <header>
            <Kicker>
              <Ref value={mission.ref} className="text-teal-ink" /> ·{" "}
              {audienceLabel(mission.audience)}
            </Kicker>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{mission.title}</h1>
            <p className="mt-2 text-muted-foreground">
              {m.mission_by({ org: mission.organization })}
            </p>
          </header>
          <dl className="grid grid-cols-2 overflow-hidden rounded-xl border sm:grid-cols-4">
            <Cell
              label={m.md_period()}
              value={`${day(mission.startsOn)} → ${day(mission.endsOn)}`}
            />
            <Cell
              label={m.mission_slots()}
              value={m.om_slots_line({
                taken: Math.min(taken, mission.slots),
                total: mission.slots,
              })}
            />
            <Cell
              label={m.mc_mode()}
              value={
                mission.fieldwork ? `${m.mission_field()} · ${mission.region}` : m.mission_remote()
              }
            />
            <Cell label={m.mc_category()} value={<CategoryTag category={mission.category} />} />
          </dl>
          <p className="whitespace-pre-wrap leading-relaxed">{mission.objective}</p>
          {mission.requirements.length > 0 && (
            <Section index={1} title={m.mission_requirements()}>
              <Numbered items={mission.requirements} />
            </Section>
          )}
          <Section index={mission.requirements.length > 0 ? 2 : 1} title={m.md_deliverables()}>
            <Numbered
              items={mission.deliverables.map(
                (q) => `${q.title}${q.required ? " *" : ""} · ${typeLabel(q.type)}`,
              )}
            />
          </Section>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <section className="relative overflow-hidden rounded-2xl bg-obsidian p-6 text-white">
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-teal" />
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
              {m.mission_per_slot()}
            </p>
            <p className="mt-1 font-heading text-4xl font-extrabold">{formatAOA(perSlot)}</p>
            <p className="mt-2 text-sm text-white/70">{m.as_due({ date: day(mission.endsOn) })}</p>
          </section>
          {mine ? (
            <Button asChild className="h-12 rounded-full">
              <Link to="/missions/a/$id" params={{ id: mine.id }}>
                {m.md_open_mine()} <ArrowRight />
              </Link>
            </Button>
          ) : verdict === "ok" ? (
            <>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm">
                <input
                  type="checkbox"
                  checked={committed}
                  onChange={(e) => setCommitted(e.target.checked)}
                  className="mt-0.5 size-4 accent-[var(--color-teal,#00c7b7)]"
                />
                {m.md_commit({ date: day(mission.endsOn) })}
              </label>
              <Button className="h-12 rounded-full" disabled={!committed} onClick={accept}>
                <Check /> {m.md_accept()}
              </Button>
            </>
          ) : (
            <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
              {blocked}
            </p>
          )}
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-teal-ink" />{" "}
            {m.mission_payment_note()}
          </p>
        </aside>
      </div>
    </div>
  );
}

/** A empresa acompanha: vagas, cada correspondência, progresso e dinheiro libertado. */
function TrackMission({ mission }: { mission: OrgMission }) {
  const { assignmentsOf } = useOrgMissions();
  const [closing, setClosing] = useState(false);
  const list = assignmentsOf(mission.id);
  const bySlot = new Map(list.map((a) => [a.slot, a]));
  const { perSlot } = missionPayout(mission.budget, mission.slots);
  const approved = list.filter((a) => a.status === "approved").length;
  const submitted = list.filter((a) => a.status === "submitted").length;
  const free = Math.max(0, mission.slots - list.length - (mission.seedTaken ?? 0));

  return (
    <div className="flex flex-col gap-6">
      <Back />
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Kicker>
            <Ref value={mission.ref} className="text-teal-ink" /> ·{" "}
            {missionStatusLabel(mission.status)} ·{" "}
            {m.mc_period({
              from: day(mission.startsOn),
              to: day(mission.endsOn),
              n: missionDays(mission.startsOn, mission.endsOn),
            })}
          </Kicker>
          <h1 className="mt-2 text-3xl font-bold">{mission.title}</h1>
          <p className="mt-1 text-muted-foreground">{m.tr_title()}</p>
        </div>
        <div className="flex gap-2">
          {mission.status === "draft" && (
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/missions/$id/edit" params={{ id: mission.id }}>
                <Pencil /> {m.om_status_draft()}
              </Link>
            </Button>
          )}
          {mission.status === "published" && (
            <Button variant="outline" className="rounded-full" onClick={() => setClosing(true)}>
              {m.tr_close()}
            </Button>
          )}
        </div>
      </header>

      <dl className="grid grid-cols-2 overflow-hidden rounded-xl border sm:grid-cols-6">
        <Cell label={m.tr_accepted()} value={`${list.length}/${mission.slots}`} />
        <Cell label={m.tr_submitted()} value={submitted} accent={submitted > 0} />
        <Cell label={m.tr_approved()} value={approved} />
        <Cell label={m.tr_free()} value={free} />
        <Cell label={m.mission_per_slot()} value={formatAOA(perSlot)} />
        <Cell label={m.tr_paid()} value={formatAOA(perSlot * approved)} />
      </dl>

      <section aria-label={m.tr_slots()} className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-bold">{m.tr_slots()}</h2>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: Math.min(mission.slots, 200) }, (_, i) => i + 1).map((slot) => {
            const a = bySlot.get(slot);
            const seeded = !a && slot <= (mission.seedTaken ?? 0);
            const label = a
              ? `${m.tr_slot({ n: slot })} · ${assignmentStatusLabel(a.status)}`
              : `${m.tr_slot({ n: slot })} · ${m.tr_free_slot()}`;
            const cls = cn(
              "flex size-10 items-center justify-center rounded-md border-2 border-foreground font-mono text-xs",
              a?.status === "approved" && "border-teal bg-teal text-obsidian",
              a?.status === "submitted" && "bg-foreground text-background",
              a?.status === "changes_requested" && "border-dashed",
              a?.status === "in_progress" && "bg-muted",
              seeded && "bg-border",
            );
            return a ? (
              <Link
                key={slot}
                to="/missions/a/$id"
                params={{ id: a.id }}
                title={label}
                aria-label={label}
                className={cls}
              >
                {slot}
              </Link>
            ) : (
              <span key={slot} title={label} className={cls}>
                <span className="sr-only">{label}</span>
                <span aria-hidden>{slot}</span>
              </span>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-bold">
          {m.om_slots_line({ taken: list.length, total: mission.slots })}
        </h2>
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">{m.tr_free_slot()}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {list.map((a) => {
              const progress = Math.round(
                assignmentProgress(mission.deliverables, a.answers) * 100,
              );
              return (
                <li key={a.id}>
                  <Link
                    to="/missions/a/$id"
                    params={{ id: a.id }}
                    className="flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-teal"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-foreground font-heading text-lg font-bold">
                      {a.slot}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{a.assignee}</p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-teal"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {m.tr_progress({ p: progress })} ·{" "}
                        {m.tr_updated({ when: formatRelative(a.updatedAt) })}
                      </p>
                    </div>
                    <span
                      className={cn("rounded-full px-2.5 py-1 text-xs", assignmentTone(a.status))}
                    >
                      {assignmentStatusLabel(a.status)}
                    </span>
                    <ChevronRight className="hidden size-4 text-muted-foreground sm:block" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Dialog open={closing} onOpenChange={setClosing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.tr_close()}</DialogTitle>
            <DialogDescription>{m.tr_close_confirm()}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{m.fc_cancel()}</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                closeMission(mission.id);
                setClosing(false);
              }}
            >
              {m.tr_close()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Cell({
  label,
  value,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="border-r border-b p-4">
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </dt>
      <dd className={cn("mt-1 text-sm font-semibold", accent && "text-teal-ink")}>{value}</dd>
    </div>
  );
}
