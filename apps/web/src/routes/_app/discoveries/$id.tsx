import { colors } from "@pww/design-tokens";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Circle,
  FileText,
  Film,
  ImageIcon,
  Loader2,
  MapPin,
  Mic,
  NotebookPen,
  Send,
  UserRound,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { CategoryTag, Panel, Ref, StatusBadge } from "#/components/app/primitives";
import { BrandLoader, NotFound } from "#/components/app/States";
import { Button } from "#/components/ui/button";
import { ApiError } from "#/features/api";
import { useDiscovery, useSubmitDiscovery } from "#/features/queries";
import type { Discovery } from "#/features/types";
import { formatBytes, formatDate, formatDateTime } from "#/lib/format";
import { statusLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/_app/discoveries/$id")({ component: DiscoveryDetail });

const EASE = [0.22, 1, 0.36, 1] as const;
const KIND_ICON = {
  photo: ImageIcon,
  video: Film,
  audio: Mic,
  document: FileText,
  note: NotebookPen,
  link: FileText,
};

/** Completude calculada a partir dos campos — não é uma classificação de verdade, é uma lista do que falta. */
function completeness(d: Discovery) {
  const checks = [
    { ok: d.title.length >= 3, gap: null },
    { ok: Boolean(d.category), gap: m.gap_category() },
    { ok: Boolean(d.summary), gap: m.gap_summary() },
    { ok: Boolean(d.location), gap: m.gap_location() },
    { ok: d.evidence.length > 0, gap: m.gap_evidence() },
    { ok: d.sources.length > 0 || Boolean(d.collectionMethod), gap: m.gap_sources() },
  ];
  const done = checks.filter((c) => c.ok).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    gaps: checks.filter((c) => !c.ok && c.gap).map((c) => c.gap as string),
  };
}

function Ring({ percent }: { percent: number }) {
  const r = 34;
  return (
    <div className="relative size-24 shrink-0">
      <svg viewBox="0 0 80 80" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r={r} fill="none" className="stroke-muted" strokeWidth="7" />
        <motion.circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          className="stroke-teal"
          strokeWidth="7"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: percent / 100 }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-heading text-xl font-extrabold">
        {percent}%
      </span>
    </div>
  );
}

function DiscoveryDetail() {
  const { id } = Route.useParams();
  const { data: d, isLoading, isError } = useDiscovery(id);
  const submit = useSubmitDiscovery();

  if (isLoading) return <BrandLoader />;
  if (isError || !d) {
    return <NotFound />;
  }

  const { percent, gaps } = completeness(d);
  const onSubmit = async () => {
    try {
      const registered = await submit.mutateAsync(d.id);
      toast.success(m.registered_toast({ ref: registered.ref ?? "" }));
    } catch (error) {
      const missing =
        error instanceof ApiError && error.code === "DISCOVERY_INCOMPLETE"
          ? m.review_missing({ fields: gaps.join(", ") })
          : String(error);
      toast.error(missing);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <BackLink />

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={d.status} />
            <CategoryTag category={d.category} />
            {d.ref ? (
              <Ref value={d.ref} />
            ) : (
              <span className="text-xs text-muted-foreground">{m.no_ref()}</span>
            )}
          </div>
          <h1 className="mt-4 text-3xl leading-tight font-bold sm:text-5xl">{d.title}</h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {d.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" /> {d.location.label}
              </span>
            )}
            {d.observedAt && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" /> {m.detail_observed()} {formatDate(d.observedAt)}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="size-4" /> {d.author.name}
            </span>
          </div>
        </div>
        {d.status === "draft" && (
          <Button
            onClick={onSubmit}
            disabled={submit.isPending}
            className="min-h-11 shrink-0 rounded-full px-6"
          >
            {submit.isPending ? <Loader2 className="animate-spin" /> : <Send />} {m.detail_submit()}
          </Button>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Panel title={m.detail_summary()}>
            <p className="text-lg leading-relaxed">{d.summary ?? "—"}</p>
            <h3 className="mt-6 text-sm font-medium text-muted-foreground">
              {m.detail_description()}
            </h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              {d.description ?? m.detail_no_description()}
            </p>
          </Panel>

          <Panel
            title={m.detail_evidence()}
            action={
              <span className="font-mono text-xs text-muted-foreground">{d.evidence.length}</span>
            }
          >
            {d.evidence.length === 0 ? (
              <p className="text-sm text-muted-foreground">{m.detail_no_evidence()}</p>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {d.evidence.map((e, i) => {
                  const Icon = KIND_ICON[e.kind];
                  return (
                    <motion.li
                      key={e.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.4, ease: EASE }}
                      className="flex flex-col overflow-hidden rounded-lg border"
                    >
                      <div className="flex aspect-[4/3] items-center justify-center bg-muted">
                        <Icon className="size-8 text-muted-foreground" />
                      </div>
                      <div className="p-3">
                        <p className="truncate text-sm font-medium">{e.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {e.sizeBytes ? `${formatBytes(e.sizeBytes)} · ` : ""}
                          {formatDateTime(e.capturedAt)}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title={m.detail_sources()}>
            {d.sources.length === 0 && !d.collectionMethod ? (
              <p className="text-sm text-muted-foreground">{m.detail_no_sources()}</p>
            ) : (
              <div className="flex flex-col gap-4 text-sm">
                {d.sources.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {d.sources.map((s) => (
                      <li key={s} className="flex gap-2">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground" /> {s}
                      </li>
                    ))}
                  </ul>
                )}
                {d.collectionMethod && (
                  <p>
                    <span className="text-muted-foreground">{m.field_method()}: </span>
                    {d.collectionMethod}
                  </p>
                )}
              </div>
            )}
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title={m.detail_completeness()}>
            <div className="flex items-center gap-5">
              <Ring percent={percent} />
              <div className="min-w-0">
                <p className="text-sm font-medium">{m.detail_gaps()}</p>
                {gaps.length === 0 ? (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-teal-ink">
                    <Check className="size-4" /> {m.gap_none()}
                  </p>
                ) : (
                  <ul className="mt-2 flex flex-col gap-1.5 text-sm text-muted-foreground">
                    {gaps.map((g) => (
                      <li key={g} className="flex gap-2">
                        <Circle className="mt-1 size-3 shrink-0" /> {g}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Panel>

          <Panel title={m.detail_proof()}>
            <p className="-mt-2 mb-5 text-sm text-muted-foreground">{m.detail_proof_hint()}</p>
            <ol className="relative flex flex-col gap-6 pl-6">
              <span className="absolute top-1.5 bottom-1.5 left-[5px] w-px bg-border" />
              {[...d.history].reverse().map((h, i) => (
                <motion.li
                  key={h.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.4, ease: EASE }}
                  className="relative"
                >
                  <span
                    className="absolute top-1 -left-6 size-[11px] rounded-full border-2 border-card"
                    style={{ backgroundColor: colors.status[h.to] }}
                  />
                  <p className="text-sm font-medium">{statusLabel(h.to)}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateTime(h.at)} · {m.history_by({ actor: h.actor })}
                  </p>
                  {h.note && (
                    <p className="mt-2 rounded-lg border-l-2 border-teal bg-muted/60 px-3 py-2 text-sm">
                      {h.note}
                    </p>
                  )}
                </motion.li>
              ))}
            </ol>
            {d.submittedAt && (
              <p className="mt-6 border-t pt-4 text-xs text-muted-foreground">
                {m.detail_submitted()} {formatDate(d.submittedAt)}
              </p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to="/discoveries"
      className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" /> {m.detail_back()}
    </Link>
  );
}
