import { canAcceptMission, todayInLuanda } from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Plus, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { EmptyState, PageHeader, Ref } from "#/components/app/primitives";
import { MissionTile } from "#/components/missions/MissionTile";
import { Button } from "#/components/ui/button";
import { useOrgMissions } from "#/features/org-missions";
import { useSession } from "#/features/session";
import { formatAOA } from "#/lib/format";
import { audienceLabel, missionStatusLabel } from "#/lib/mission-labels";
import { cn } from "#/lib/utils";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/missions/")({ component: Missions });

type Filter = "all" | "field" | "remote";

/** Missões: quem procura trabalho vê as que pode aceitar; a empresa também cria e acompanha as suas. */
function Missions() {
  const session = useSession();
  const { missions, takenOf, myAssignmentFor, assignmentsOf } = useOrgMissions();
  const [filter, setFilter] = useState<Filter>("all");
  const isOrganization = session?.accountType === "organization";
  const accountType = session?.accountType ?? "person";

  const mine = missions.filter((mission) => mission.owner === "me");
  const open = useMemo(() => {
    const today = todayInLuanda();
    return missions.filter((mission) => {
      if (mission.owner === "me" || mission.status !== "published") return false;
      if (myAssignmentFor(mission.id)) return true;
      const verdict = canAcceptMission({
        status: mission.status,
        audience: mission.audience,
        accountType,
        endsOn: mission.endsOn,
        slots: mission.slots,
        taken: takenOf(mission),
        today,
      });
      return verdict !== "audience" && verdict !== "expired";
    });
  }, [missions, accountType, myAssignmentFor, takenOf]);
  const shown = open.filter((mission) =>
    filter === "field" ? mission.fieldwork : filter === "remote" ? !mission.fieldwork : true,
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={m.nav_missions()}
        title={m.missions_title()}
        description={m.missions_subtitle()}
        actions={
          isOrganization ? (
            <Button asChild className="rounded-full">
              <Link to="/missions/new">
                <Plus /> {m.om_create()}
              </Link>
            </Button>
          ) : undefined
        }
      />

      {isOrganization ? (
        <>
          <Link
            to="/missions/new"
            className="group relative overflow-hidden rounded-2xl bg-obsidian p-6 text-white sm:p-8"
          >
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-teal" />
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
              {m.om_create_q()}
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
              {m.om_create()}
              <span className="text-teal">?</span>
            </p>
            <p className="mt-1 text-sm text-white/70">{m.om_create_hint()}</p>
            <ArrowRight className="absolute top-1/2 right-6 size-6 -translate-y-1/2 transition-transform group-hover:translate-x-1" />
          </Link>

          <section className="flex flex-col gap-3">
            <h2 className="font-heading text-lg font-bold">{m.om_mine()}</h2>
            {mine.length === 0 ? (
              <p className="text-sm text-muted-foreground">{m.om_empty_mine()}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {mine.map((mission) => {
                  const toReview = assignmentsOf(mission.id).filter(
                    (a) => a.status === "submitted",
                  ).length;
                  return (
                    <li key={mission.id}>
                      <Link
                        to={mission.status === "draft" ? "/missions/$id/edit" : "/missions/$id"}
                        params={{ id: mission.id }}
                        className="flex flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-teal sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{mission.title || "—"}</p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <Ref value={mission.ref} className="text-[11px]" /> ·{" "}
                            {audienceLabel(mission.audience)} ·{" "}
                            {m.om_slots_line({
                              taken: Math.min(takenOf(mission), mission.slots),
                              total: mission.slots,
                            })}
                          </p>
                        </div>
                        <span className="font-mono text-sm">{formatAOA(mission.budget)}</span>
                        <span
                          className={cn(
                            "inline-flex w-fit rounded-full px-2.5 py-1 text-xs",
                            toReview > 0
                              ? "bg-foreground text-background"
                              : mission.status === "published"
                                ? "bg-teal/12 text-teal-ink"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {toReview > 0
                            ? m.om_to_review({ n: toReview })
                            : missionStatusLabel(mission.status)}
                        </span>
                        <ChevronRight className="hidden size-4 text-muted-foreground sm:block" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <h2 className="font-heading text-lg font-bold">{m.om_open()}</h2>
        </>
      ) : (
        <p className="flex items-start gap-3 rounded-xl border bg-muted/60 p-4 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-ink" />
          {m.mission_payment_note()}
        </p>
      )}

      <div role="tablist" className="flex gap-5 border-b">
        {(
          [
            ["all", m.mission_filter_all()],
            ["field", m.mission_field()],
            ["remote", m.mission_remote()],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            onClick={() => setFilter(value)}
            className={cn(
              "-mb-px border-b-2 pb-2 text-sm",
              filter === value
                ? "border-foreground font-medium"
                : "border-transparent text-muted-foreground",
            )}
          >
            {label} ·{" "}
            {value === "all"
              ? open.length
              : open.filter((x) => x.fieldwork === (value === "field")).length}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title={m.mission_empty()} body={m.missions_subtitle()} />
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {shown.map((mission, i) => (
            <motion.li
              key={mission.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <MissionTile
                mission={mission}
                taken={takenOf(mission)}
                accepted={Boolean(myAssignmentFor(mission.id))}
              />
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
