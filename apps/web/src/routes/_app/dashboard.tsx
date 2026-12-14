import { colors } from "@pww/design-tokens";
import type { DiscoveryStatus } from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CompleteProfileCard } from "#/components/account/CompleteProfileCard";
import { IdentityCard } from "#/components/app/IdentityCard";
import { Kicker, Panel, Ref, StatusBadge } from "#/components/app/primitives";
import { MissionTile } from "#/components/missions/MissionTile";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { useOrgMissions } from "#/features/org-missions";
import { usePaidForms } from "#/features/paid-forms";
import { useMe, useMyDiscoveries } from "#/features/queries";
import type { Discovery } from "#/features/types";
import { formatRelative } from "#/lib/format";
import { statusLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/dashboard")({ component: Overview });

const EASE = [0.22, 1, 0.36, 1] as const;

/** Saudação pela hora de Luanda — calculada só no browser (evita diferença SSR/hidratação). */
function useGreeting() {
  const [greeting, setGreeting] = useState<string | null>(null);
  useEffect(() => {
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        hourCycle: "h23",
        timeZone: "Africa/Luanda",
      }).format(new Date()),
    );
    setGreeting(
      hour < 12 ? m.greeting_morning() : hour < 19 ? m.greeting_afternoon() : m.greeting_evening(),
    );
  }, []);
  return greeting;
}

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const node = ref.current;
    const controls = animate(0, value, {
      duration: 1.1,
      ease: EASE,
      onUpdate: (v) => {
        node.textContent = String(Math.round(v)).padStart(2, "0");
      },
    });
    return () => controls.stop();
  }, [inView, value]);
  return (
    <span ref={ref} className="tabular-nums">
      {String(value).padStart(2, "0")}
    </span>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`mt-3 font-heading text-4xl font-extrabold ${accent ? "text-teal-ink" : ""}`}>
        <CountUp value={value} />
      </p>
    </div>
  );
}

/** Barra segmentada: onde estão as descobertas no ciclo de validação. */
function Pipeline({ discoveries }: { discoveries: Discovery[] }) {
  const groups: { key: DiscoveryStatus; statuses: DiscoveryStatus[] }[] = [
    { key: "draft", statuses: ["draft"] },
    { key: "registered", statuses: ["registered", "evidence_provided"] },
    { key: "under_review", statuses: ["under_review"] },
    { key: "needs_update", statuses: ["needs_update"] },
    { key: "verified", statuses: ["verified", "buyer_confirmed"] },
    { key: "rejected", statuses: ["rejected"] },
  ];
  const total = Math.max(1, discoveries.length);
  const counts = groups.map((g) => ({
    ...g,
    count: discoveries.filter((d) => g.statuses.includes(d.status)).length,
  }));
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
        {counts.map((g, i) =>
          g.count ? (
            <motion.div
              key={g.key}
              initial={{ width: 0 }}
              animate={{ width: `${(g.count / total) * 100}%` }}
              transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: EASE }}
              style={{ backgroundColor: colors.status[g.key] }}
              className="h-full border-r-2 border-card last:border-r-0"
            />
          ) : null,
        )}
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        {counts.map((g) => (
          <li key={g.key} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: colors.status[g.key] }}
            />
            <span className="truncate text-muted-foreground">{statusLabel(g.key)}</span>
            <span className="ml-auto font-mono text-xs">{g.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Overview() {
  const greeting = useGreeting();
  const { data: me } = useMe();
  const { data: mine, isLoading } = useMyDiscoveries();
  const { missions, takenOf, myAssignmentFor } = useOrgMissions();
  const { forms, myResponseTo } = usePaidForms();
  const opportunities = missions
    .filter((x) => x.owner !== "me" && x.status === "published")
    .slice(0, 2);
  const openForms = forms.filter(
    (f) => f.owner === "other" && f.status === "published" && !myResponseTo(f.id),
  ).length;

  const all = mine ?? [];
  const count = (...statuses: DiscoveryStatus[]) =>
    all.filter((d) => statuses.includes(d.status)).length;
  const firstName = me?.fullName.split(" ")[0] ?? "";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <Kicker>{m.nav_overview()}</Kicker>
        <h1 className="mt-1 min-h-10 text-3xl font-bold sm:text-4xl">
          {greeting && firstName ? `${greeting}, ${firstName}.` : " "}
        </h1>
        <p className="text-muted-foreground">{m.overview_subtitle()}</p>
      </header>

      <CompleteProfileCard />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Acção principal do ecrã */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative flex min-h-64 flex-col justify-between overflow-hidden rounded-2xl bg-ink p-7 text-ink-foreground lg:col-span-3"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-4 font-heading text-[16rem] leading-none font-extrabold text-teal/15 select-none"
          >
            ?
          </span>
          <div className="relative max-w-md">
            <h2 className="text-2xl font-bold sm:text-3xl">{m.share_title()}</h2>
            <p className="mt-3 text-white/65">{m.share_subtitle()}</p>
          </div>
          <Button
            asChild
            size="lg"
            className="relative mt-8 min-h-12 w-fit rounded-full bg-teal px-6 text-obsidian hover:bg-teal/90"
          >
            <Link to="/discoveries/new">
              <Plus /> {m.nav_new_discovery()}
            </Link>
          </Button>
        </motion.section>

        <div className="lg:col-span-2">
          {me ? (
            <Link to="/identity" aria-label={m.overview_identity()} className="block">
              <IdentityCard member={me} size="sm" />
            </Link>
          ) : (
            <Skeleton className="aspect-[1.586/1] w-full rounded-[1.25rem]" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={`s-${i}`} className="h-[118px] rounded-xl" />
          ))
        ) : (
          <>
            <Stat label={m.stat_discoveries()} value={all.length} />
            <Stat label={m.stat_verified()} value={count("verified", "buyer_confirmed")} accent />
            <Stat
              label={m.stat_in_review()}
              value={count("registered", "evidence_provided", "under_review")}
            />
            <Stat label={m.stat_drafts()} value={count("draft")} />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel
          title={m.overview_recent()}
          className="lg:col-span-3"
          action={
            <Link
              to="/discoveries"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              {m.overview_view_all()} <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          <ul className="-mx-2">
            {isLoading
              ? Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={`r-${i}`} className="mx-2 my-2 h-12" />
                ))
              : all.slice(0, 5).map((d, i) => (
                  <motion.li
                    key={d.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.4, ease: EASE }}
                  >
                    <Link
                      to="/discoveries/$id"
                      params={{ id: d.id }}
                      className="group flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{d.title}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                          {d.ref ? <Ref value={d.ref} className="text-[11px]" /> : m.no_ref()}
                          <span>· {formatRelative(d.updatedAt)}</span>
                        </p>
                      </div>
                      <StatusBadge status={d.status} />
                    </Link>
                  </motion.li>
                ))}
          </ul>
        </Panel>

        <Panel title={m.overview_pipeline()} className="lg:col-span-2">
          <p className="-mt-2 mb-5 text-sm text-muted-foreground">{m.overview_pipeline_hint()}</p>
          {isLoading ? <Skeleton className="h-24" /> : <Pipeline discoveries={all} />}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold">{m.overview_missions()}</h2>
            <Link
              to="/missions"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              {m.overview_view_all()} <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {opportunities.map((mission) => (
              <MissionTile
                key={mission.id}
                mission={mission}
                taken={takenOf(mission)}
                accepted={Boolean(myAssignmentFor(mission.id))}
              />
            ))}
          </div>
        </section>

        <Panel title={m.forms_title()} className="flex flex-col lg:col-span-2">
          <p className="text-sm text-muted-foreground">{m.ff_rule()}</p>
          <div className="mt-4 flex flex-1 flex-col gap-2">
            <Link
              to="/forms"
              className="flex items-center justify-between rounded-xl border p-4 transition-colors hover:border-teal"
            >
              <span>
                <span className="block text-sm font-medium">{m.forms_tab_available()}</span>
                <span className="text-xs text-muted-foreground">
                  {m.forms_count_open({ n: openForms })}
                </span>
              </span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/forms/$id/edit"
              params={{ id: "new" }}
              className="flex items-center justify-between rounded-xl bg-obsidian p-4 text-white"
            >
              <span>
                <span className="block text-sm font-medium">{m.forms_new()}</span>
                <span className="text-xs text-white/60">{m.forms_new_hint()}</span>
              </span>
              <Plus className="size-4 text-teal" />
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
