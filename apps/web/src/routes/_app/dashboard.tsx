import { colors } from "@pww/design-tokens";
import type { DiscoveryStatus } from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Plus, Sparkles } from "lucide-react";
import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CompleteProfileCard } from "#/components/account/CompleteProfileCard";
import { IdentityCard } from "#/components/app/IdentityCard";
import { MissionCard } from "#/components/app/MissionCard";
import { Kicker, Panel, Ref, StatusBadge } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { useAppliedMissions } from "#/features/applied";
import { useMe, useMissions, useMyDiscoveries } from "#/features/queries";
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
  const navigate = useNavigate();
  const { data: me } = useMe();
  const { data: mine, isLoading } = useMyDiscoveries();
  const { data: missions = [] } = useMissions();
  const { applied, apply } = useAppliedMissions();
  const [question, setQuestion] = useState("");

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
            {missions.slice(0, 2).map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                compact
                applied={applied.includes(mission.id)}
                onApply={apply}
              />
            ))}
          </div>
        </section>

        <Panel title={m.overview_ai_title()} className="flex flex-col lg:col-span-2">
          <form
            className="flex flex-1 flex-col"
            onSubmit={(event) => {
              event.preventDefault();
              void navigate({ to: "/assistant", search: { q: question.trim() || undefined } });
            }}
          >
            <div className="flex flex-1 flex-col rounded-xl border bg-background p-4 focus-within:border-teal">
              <Sparkles className="size-5 text-teal-ink" />
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={m.overview_ai_placeholder()}
                rows={4}
                className="mt-3 flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <Button type="submit" size="sm" className="mt-3 self-end rounded-full">
                {m.ai_send()} <ArrowUpRight />
              </Button>
            </div>
          </form>
          <p className="mt-3 text-xs text-muted-foreground">{m.ai_rule()}</p>
        </Panel>
      </div>
    </div>
  );
}
