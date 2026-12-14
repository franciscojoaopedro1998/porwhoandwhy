import { CATEGORY_SLUGS, provinceSlug } from "@pww/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  CalendarClock,
  EyeOff,
  Flag,
  Globe2,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  TrendingUp,
  Undo2,
  Unlock,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { CategoryTag, Ref } from "#/components/app/primitives";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { Button } from "#/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { Progress } from "#/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "#/components/ui/tooltip";
import { useAppliedMissions } from "#/features/applied";
import { toggleFollowing, useAccess, useFollowing } from "#/features/engagement";
import type { FeedItem } from "#/features/feed-data";
import { useSession } from "#/features/session";
import {
  hashtag,
  questionCount,
  reactionCounts,
  socialContext,
  useCreatedQuestions,
  useMyReactions,
} from "#/features/social";
import { formatAOA, formatCompact, formatDate, formatRelative } from "#/lib/format";
import { categoryLabel, roleLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";
import { EvidenceArt } from "./EvidenceArt";
import { Lightbox } from "./post/Lightbox";
import { Questions } from "./post/Questions";
import { ReactionButton, ReactionSummary } from "./post/Reactions";
import { SaveButton, ShareMenu } from "./post/ShareAndSave";
import {
  AuthorAvatar,
  CredibilityAvatar,
  credibilityOf,
  hidePost,
  shareLink,
  unhidePost,
  useHidden,
} from "./shared";

export { AuthorAvatar, shareLink };

const EASE = [0.22, 1, 0.36, 1] as const;
const postPath = (item: FeedItem) => (item.kind === "mission" ? "/missions" : `/d/${item.slug}`);

/** Mosaico de evidências: abre a galeria (lightbox); sem acesso, esbatido com cadeado. */
function EvidenceMosaic({
  item,
  unlocked,
  onOpen,
}: {
  item: FeedItem;
  unlocked: boolean;
  onOpen: (i: number) => void;
}) {
  const shown = item.evidence.slice(0, 4);
  const extra = item.evidence.length - shown.length;
  if (!shown.length) return null;
  const layout =
    shown.length === 1
      ? "grid-cols-1 [&>*]:aspect-[16/9]"
      : shown.length === 2
        ? "grid-cols-2 [&>*]:aspect-[4/3]"
        : shown.length === 3
          ? "grid-cols-2 [&>*:first-child]:row-span-2 [&>*]:aspect-[4/3] [&>*:first-child]:aspect-auto"
          : "grid-cols-2 [&>*]:aspect-[16/10]";
  return (
    <div className="relative mt-3 -mx-4 overflow-hidden sm:mx-0 sm:rounded-xl">
      <div className={`grid gap-0.5 ${layout}`}>
        {shown.map((e, i) => (
          <button
            key={e.id}
            type="button"
            onClick={() => onOpen(i)}
            className="group relative overflow-hidden"
            aria-label={`${m.locked_evidence()} ${i + 1}`}
          >
            <EvidenceArt
              seed={e.id}
              kind={e.kind}
              className={`h-full w-full transition-transform duration-700 group-hover:scale-105 ${unlocked ? "" : "scale-110 blur-md"}`}
            />
            {i === shown.length - 1 && extra > 0 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 font-heading text-2xl font-bold text-white">
                +{extra}
              </span>
            )}
          </button>
        ))}
      </div>
      {!unlocked && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-4 py-2 text-sm font-medium text-white backdrop-blur-md">
            <Lock className="size-4" /> {item.evidence.length} · {m.locked_evidence()}
          </span>
        </span>
      )}
    </div>
  );
}

function ReportCover({ item }: { item: FeedItem }) {
  const bars = [38, 62, 45, 80, 56, 70, 92];
  return (
    <Link
      to="/d/$slug"
      params={{ slug: item.slug }}
      className="mt-3 flex overflow-hidden rounded-xl bg-ink text-ink-foreground"
    >
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-teal">
          {m.report_label()} · {item.report?.period}
        </p>
        <p className="mt-6 font-heading text-xl leading-tight font-bold sm:text-2xl">
          {item.title}
        </p>
        <p className="mt-4 text-xs text-white/55">
          {m.report_pages({ pages: String(item.report?.pages ?? 0) })} · PDF
        </p>
      </div>
      <div
        className="hidden w-40 items-end gap-1.5 border-l border-white/10 p-5 sm:flex"
        aria-hidden="true"
      >
        {bars.map((h, i) => (
          <motion.span
            key={`bar-${i}`}
            initial={{ height: 0 }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.06, ease: EASE }}
            className={`flex-1 rounded-sm ${i === bars.length - 1 ? "bg-teal" : "bg-white/25"}`}
          />
        ))}
      </div>
    </Link>
  );
}

function MissionBlock({ item }: { item: FeedItem }) {
  const mission = item.mission;
  if (!mission) return null;
  return (
    <div className="mt-3 rounded-xl border border-teal/30 bg-teal/[0.06] p-4">
      <dl className="grid grid-cols-3 gap-3 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">{m.mission_budget()}</dt>
          <dd className="mt-0.5 font-medium">{formatAOA(mission.budget)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{m.mission_deadline()}</dt>
          <dd className="mt-0.5 inline-flex items-center gap-1 font-medium">
            <CalendarClock className="size-3.5" /> {formatDate(mission.deadline)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{m.mission_slots()}</dt>
          <dd className="mt-0.5 inline-flex items-center gap-1 font-medium">
            <Users className="size-3.5" />
            {m.mission_slots_value({
              taken: String(mission.slots.taken),
              total: String(mission.slots.total),
            })}
          </dd>
        </div>
      </dl>
      <Progress value={(mission.slots.taken / mission.slots.total) * 100} className="mt-3 h-1" />
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal-ink">
        <BadgeCheck className="size-3.5" /> {m.mission_free()}
      </p>
    </div>
  );
}

function LockedStrip({ item, unlocked }: { item: FeedItem; unlocked: boolean }) {
  if (!item.locked || item.price === undefined) return null;
  return (
    <Link
      to="/d/$slug"
      params={{ slug: item.slug }}
      className={`group mt-3 flex items-center gap-3 rounded-xl border p-3 transition-colors ${
        unlocked ? "border-teal/40 bg-teal/[0.06]" : "border-dashed hover:border-foreground/30"
      }`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${unlocked ? "bg-teal text-obsidian" : "bg-muted"}`}
      >
        {unlocked ? <Unlock className="size-4" /> : <Lock className="size-4" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{unlocked ? m.unlocked_badge() : m.locked_label()}</p>
        <p className="truncate text-xs text-muted-foreground">{item.locked.includes.join(" · ")}</p>
      </div>
      {!unlocked && (
        <span className="shrink-0 font-mono text-sm font-medium">{formatAOA(item.price)}</span>
      )}
    </Link>
  );
}

function Hashtags({ item }: { item: FeedItem }) {
  return (
    <p className="mt-2 flex flex-wrap gap-x-2 text-sm">
      <Link
        to="/explore/$category"
        params={{ category: CATEGORY_SLUGS[item.category] }}
        className="font-medium text-teal-ink hover:underline"
      >
        {hashtag(categoryLabel(item.category))}
      </Link>
      {item.province && (
        <Link
          to="/regions/$region"
          params={{ region: provinceSlug(item.province) }}
          className="font-medium text-teal-ink hover:underline"
        >
          {hashtag(item.province)}
        </Link>
      )}
    </p>
  );
}

/** Seguir sem sair do feed (estilo LinkedIn). */
function FollowInline({ item }: { item: FeedItem }) {
  const following = useFollowing();
  const requireAuth = useRequireAuth();
  const session = useSession();
  const isOrg = item.author.role === "organization" || item.author.role === "operations";
  if (following.includes(item.author.id) || (session && item.author.name === session.user.name))
    return null;
  return (
    <button
      type="button"
      onClick={() => {
        const run = () => {
          toggleFollowing(item.author.id);
          toast.success(m.follow_toast({ name: item.author.name }));
        };
        if (requireAuth("follow", run)) run();
      }}
      className="inline-flex items-center gap-0.5 text-sm font-semibold text-teal-ink hover:underline"
    >
      <Plus className="size-3.5" /> {isOrg ? m.follow_org() : m.rail_follow()}
    </button>
  );
}

function PostMenu({ item }: { item: FeedItem }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label={m.action_more()}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuItem onSelect={() => shareLink(postPath(item))}>
          <Link2 /> {m.action_copy_link()}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            hidePost(item.id);
          }}
        >
          <EyeOff /> {m.post_not_interested()}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast(m.reported_toast())}>
          <Flag /> {m.action_report()}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Publicação ocultada ("Não me interessa"), com desfazer. */
function HiddenPost({ item }: { item: FeedItem }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center justify-between gap-3 rounded-2xl border border-dashed bg-card px-4 py-3 text-sm"
    >
      <span className="inline-flex items-center gap-2 text-muted-foreground">
        <EyeOff className="size-4" /> {m.post_hidden()}
      </span>
      <button
        type="button"
        onClick={() => unhidePost(item.id)}
        className="inline-flex items-center gap-1 font-medium hover:underline"
      >
        <Undo2 className="size-4" /> {m.post_undo()}
      </button>
    </motion.div>
  );
}

/** Vista principal (lista, estilo LinkedIn/Facebook). */
export function FeedPost({ item, focused = false }: { item: FeedItem; focused?: boolean }) {
  const navigate = useNavigate();
  const requireAuth = useRequireAuth();
  const following = useFollowing();
  const hidden = useHidden().includes(item.id);
  const { unlocked } = useAccess(item.id);
  const { applied, apply } = useAppliedMissions();
  const createdQuestions = useCreatedQuestions();
  const [expanded, setExpanded] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const isApplied = applied.includes(item.id);
  const context = socialContext(item, following);
  const questions = questionCount(item.id, createdQuestions);
  const score = credibilityOf(item.author.slug);

  if (hidden) return <HiddenPost item={item} />;

  const onApply = () => {
    const doApply = () => {
      apply(item.id);
      toast.success(m.mission_applied_toast());
    };
    if (requireAuth("apply", doApply)) doApply();
  };

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={`rounded-2xl border bg-card transition-shadow ${focused ? "ring-2 ring-teal" : ""}`}
    >
      {context && (
        <p className="flex items-center gap-2 border-b px-4 py-2.5 text-xs text-muted-foreground sm:px-5">
          {context.kind === "network" ? (
            <>
              <Users className="size-3.5" />
              <span>
                <Link
                  to="/u/$slug"
                  params={{ slug: context.slug }}
                  className="font-semibold text-foreground hover:underline"
                >
                  {context.name}
                </Link>{" "}
                {m.context_network({ count: String(context.others) })}
              </span>
            </>
          ) : (
            <>
              <TrendingUp className="size-3.5 text-teal-ink" />{" "}
              {m.context_trending({ region: context.region })}
            </>
          )}
        </p>
      )}

      <div className="p-4 sm:p-5">
        {/* Autor */}
        <header className="flex items-start gap-3">
          <Link to="/u/$slug" params={{ slug: item.author.slug }} aria-label={item.author.name}>
            <CredibilityAvatar author={item.author} size={48} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 text-sm">
              <Link
                to="/u/$slug"
                params={{ slug: item.author.slug }}
                className="inline-flex items-center gap-1 font-semibold hover:underline"
              >
                {item.author.name}
                {item.author.verified && <BadgeCheck className="size-4 shrink-0 text-teal-ink" />}
              </Link>
              <FollowInline item={item} />
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {roleLabel(item.author.role)}
              {score !== null && ` · ${m.cred_short({ score: String(score) })}`}
            </p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              {formatRelative(item.createdAt)} · <MapPin className="size-3" /> {item.region} ·{" "}
              <Globe2 className="size-3" />
            </p>
          </div>
          <PostMenu item={item} />
        </header>

        {/* Etiquetas e verificação */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {item.kind === "report" && (
            <span className="rounded-md bg-ink px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-foreground">
              {m.report_label()}
            </span>
          )}
          {item.kind === "mission" && (
            <span className="rounded-md bg-teal px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-obsidian">
              {m.mission_label()}
            </span>
          )}
          <CategoryTag category={item.category} />
          <Ref value={item.ref} className="text-[11px]" />
          {item.proof && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex cursor-help items-center gap-1 text-xs text-teal-ink">
                  <ShieldCheck className="size-3.5" />
                  {m.post_verified_by({ who: item.proof.by, date: formatDate(item.proof.at) })}
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-64">{item.proof.note}</TooltipContent>
            </Tooltip>
          )}
        </div>

        {/* Conteúdo */}
        {item.kind !== "report" && (
          <h2 className="mt-3 font-heading text-lg leading-snug font-bold sm:text-xl">
            {item.kind === "mission" ? (
              item.title
            ) : (
              <Link to="/d/$slug" params={{ slug: item.slug }} className="hover:underline">
                {item.title}
              </Link>
            )}
          </h2>
        )}
        <div className="mt-1.5 text-[15px] leading-relaxed text-foreground/85">
          <p className={expanded ? "" : "line-clamp-3"}>{item.teaser}</p>
          {item.teaser.length > 160 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline"
            >
              {expanded ? m.see_less() : m.see_more()}
            </button>
          )}
        </div>
        <Hashtags item={item} />

        {item.kind === "report" && <ReportCover item={item} />}
        {item.kind === "discovery" && (
          <EvidenceMosaic item={item} unlocked={unlocked} onOpen={setLightbox} />
        )}
        {item.kind === "mission" && <MissionBlock item={item} />}
        {item.kind !== "mission" && <LockedStrip item={item} unlocked={unlocked} />}

        {/* Resumo de reacções + perguntas */}
        <div className="mt-3">
          <ReactionSummary
            item={item}
            questions={questions}
            onQuestions={() => setShowQuestions(true)}
          />
        </div>

        {/* Acções */}
        <footer className="mt-2 flex items-center gap-0.5 border-t pt-2">
          <ReactionButton item={item} />
          <button
            type="button"
            onClick={() => setShowQuestions((v) => !v)}
            aria-expanded={showQuestions}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 text-sm transition-colors hover:bg-muted ${showQuestions ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <MessageCircle className="size-[18px]" />
            <span className="hidden sm:inline">{m.qa_ask()}</span>
          </button>
          <ShareMenu item={item} path={postPath(item)} />
          <SaveButton item={item} />
          <div className="ml-auto hidden sm:block">
            {item.kind === "mission" ? (
              <Button
                size="sm"
                className="rounded-full px-4"
                disabled={isApplied}
                onClick={onApply}
              >
                {isApplied ? m.mission_applied() : m.mission_apply()}
              </Button>
            ) : (
              <Button
                size="sm"
                variant={unlocked ? "secondary" : "default"}
                className="rounded-full px-4"
                onClick={() => navigate({ to: "/d/$slug", params: { slug: item.slug } })}
              >
                {unlocked ? <Unlock className="size-3.5" /> : <Lock className="size-3.5" />}{" "}
                {m.action_view_data()}
              </Button>
            )}
          </div>
        </footer>

        <AnimatePresence initial={false}>
          {showQuestions && <Questions item={item} />}
        </AnimatePresence>
      </div>

      {item.kind === "discovery" && (
        <Lightbox
          item={item}
          index={lightbox}
          unlocked={unlocked}
          onIndex={setLightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </motion.article>
  );
}

/** Vista em grelha (estilo Pinterest): imagem primeiro, guardar ao passar o cursor. */
const PIN_RATIOS = [
  "aspect-[3/4]",
  "aspect-square",
  "aspect-[4/5]",
  "aspect-[2/3]",
  "aspect-[5/6]",
];
export function PinCard({ item }: { item: FeedItem }) {
  const mine = useMyReactions()[item.id];
  const { total } = reactionCounts(item, mine);
  const { unlocked } = useAccess(item.id);
  const ratio = PIN_RATIOS[(item.id.length + item.stats.views) % PIN_RATIOS.length];
  const isMission = item.kind === "mission";

  const media = (
    <div className={`group relative overflow-hidden rounded-2xl ${ratio}`}>
      {item.kind === "discovery" ? (
        <EvidenceArt
          seed={item.id}
          kind="photo"
          className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105 [&>span]:hidden"
        />
      ) : (
        <div
          className={`absolute inset-0 flex flex-col justify-end p-4 ${isMission ? "bg-teal text-obsidian" : "bg-ink text-ink-foreground"}`}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-70">
            {isMission ? m.mission_label() : m.report_label()}
          </p>
          <p className="mt-2 font-heading text-lg leading-tight font-bold">{item.title}</p>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="absolute top-3 right-3 opacity-0 transition-opacity group-hover:opacity-100">
        <SaveButton item={item} variant="pin" />
      </div>
      <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
        {categoryLabel(item.category)}
      </span>
      {!isMission && !unlocked && (
        <span className="absolute top-3 left-3 flex size-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur">
          <Lock className="size-3.5" />
        </span>
      )}
    </div>
  );

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="mb-4 break-inside-avoid"
    >
      {isMission ? (
        <Link to="/missions">{media}</Link>
      ) : (
        <Link to="/d/$slug" params={{ slug: item.slug }}>
          {media}
        </Link>
      )}
      <div className="px-1 pt-2">
        {item.kind === "discovery" && (
          <p className="line-clamp-2 text-sm leading-snug font-semibold">{item.title}</p>
        )}
        <div className="mt-1.5 flex items-center gap-2">
          <Link
            to="/u/$slug"
            params={{ slug: item.author.slug }}
            className="flex min-w-0 items-center gap-1.5"
          >
            <AuthorAvatar author={item.author} className="size-6" />
            <span className="truncate text-xs text-muted-foreground hover:text-foreground">
              {item.author.name}
            </span>
          </Link>
          {total > 0 && (
            <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">
              {formatCompact(total)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/** Vista compacta (estilo X): densa, para ler muito em pouco espaço. */
export function CompactPost({ item, focused = false }: { item: FeedItem; focused?: boolean }) {
  const hidden = useHidden().includes(item.id);
  const createdQuestions = useCreatedQuestions();
  const mine = useMyReactions()[item.id];
  const { total } = reactionCounts(item, mine);
  const [showQuestions, setShowQuestions] = useState(false);
  if (hidden) return <HiddenPost item={item} />;
  const questions = questionCount(item.id, createdQuestions);

  return (
    <article
      className={`flex gap-3 px-4 py-3 transition-colors hover:bg-muted/40 ${focused ? "bg-teal/[0.06]" : ""}`}
    >
      <Link to="/u/$slug" params={{ slug: item.author.slug }} aria-label={item.author.name}>
        <AuthorAvatar author={item.author} className="size-10" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-sm">
          <Link
            to="/u/$slug"
            params={{ slug: item.author.slug }}
            className="truncate font-semibold hover:underline"
          >
            {item.author.name}
          </Link>
          {item.author.verified && <BadgeCheck className="size-4 shrink-0 text-teal-ink" />}
          <span className="truncate text-muted-foreground">@{item.author.slug}</span>
          <span className="shrink-0 text-muted-foreground">· {formatRelative(item.createdAt)}</span>
          <span className="ml-auto">
            <PostMenu item={item} />
          </span>
        </p>
        {item.kind === "mission" ? (
          <p className="-mt-1 text-[15px] font-semibold">{item.title}</p>
        ) : (
          <Link
            to="/d/$slug"
            params={{ slug: item.slug }}
            className="-mt-1 block text-[15px] font-semibold hover:underline"
          >
            {item.title}
          </Link>
        )}
        <p className="mt-0.5 line-clamp-2 text-sm text-foreground/80">{item.teaser}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-teal-ink">{hashtag(categoryLabel(item.category))}</span>
          {item.price !== undefined && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Lock className="size-3" /> {formatAOA(item.price)}
            </span>
          )}
        </div>
        <div className="mt-1 -ml-3 flex items-center justify-between pr-4 text-muted-foreground sm:max-w-md">
          <span className="inline-flex items-center">
            <ReactionButton item={item} compact />
            <span className="-ml-2 text-xs">{total > 0 ? formatCompact(total) : ""}</span>
          </span>
          <button
            type="button"
            onClick={() => setShowQuestions((v) => !v)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs hover:bg-muted hover:text-foreground"
          >
            <MessageCircle className="size-[18px]" /> {questions || ""}
          </button>
          <ShareMenu item={item} path={postPath(item)} compact />
          <SaveButton item={item} compact />
          <span className="hidden items-center gap-1 text-xs sm:inline-flex">
            {m.post_views({ count: formatCompact(item.stats.views) })}
          </span>
        </div>
        <AnimatePresence initial={false}>
          {showQuestions && <Questions item={item} />}
        </AnimatePresence>
      </div>
    </article>
  );
}
