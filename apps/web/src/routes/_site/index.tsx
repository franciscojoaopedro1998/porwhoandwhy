import { DISCOVERY_CATEGORIES, type DiscoveryCategory } from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUp, Keyboard, LayoutGrid, List, Plus, Repeat2, Rows3, X } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EmptyState } from "#/components/app/primitives";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import { CompactPost, FeedPost, PinCard } from "#/components/feed/FeedPost";
import { Composer, Highlights } from "#/components/feed/Highlights";
import { LeftRail, RightRail } from "#/components/feed/Rails";
import { Button } from "#/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "#/components/ui/dialog";
import { Skeleton } from "#/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "#/components/ui/tooltip";
import { useInterestTopics } from "#/features/account";
import { type FeedTab, useFeed } from "#/features/feed";
import { allFeedItems, type FeedItem, incomingItems } from "#/features/feed-data";
import { useSession } from "#/features/session";
import {
  type FeedView,
  setFeedView,
  setReaction,
  useFeedView,
  useMyReactions,
  useReposts,
} from "#/features/social";
import { formatRelative } from "#/lib/format";
import { categoryLabel } from "#/lib/labels";
import { organizationLd, seo, websiteLd } from "#/lib/seo";
import { m } from "#/paraglide/messages";

type FeedSearch = { q?: string; cat?: DiscoveryCategory; tab?: FeedTab };
const TABS: FeedTab[] = ["for_you", "recent", "verified", "reports", "missions"];

export const Route = createFileRoute("/_site/")({
  head: () =>
    seo({
      title: `POR WHO? & WHY? — ${m.brand_category()}`,
      description: m.explore_subtitle(),
      path: "/",
      jsonLd: [websiteLd(), organizationLd()],
    }),
  component: Feed,
  validateSearch: (search: Record<string, unknown>): FeedSearch => ({
    q: typeof search.q === "string" && search.q ? search.q : undefined,
    cat: DISCOVERY_CATEGORIES.includes(search.cat as DiscoveryCategory)
      ? (search.cat as DiscoveryCategory)
      : undefined,
    tab: TABS.includes(search.tab as FeedTab) ? (search.tab as FeedTab) : undefined,
  }),
});

const EASE = [0.22, 1, 0.36, 1] as const;
const TAB_LABEL: Record<FeedTab, () => string> = {
  for_you: m.tab_for_you,
  recent: m.tab_recent,
  verified: m.tab_verified,
  reports: m.tab_reports,
  missions: m.tab_missions,
};
const VIEWS: { id: FeedView; icon: typeof List; label: () => string }[] = [
  { id: "list", icon: List, label: m.view_list },
  { id: "grid", icon: LayoutGrid, label: m.view_grid },
  { id: "compact", icon: Rows3, label: m.view_compact },
];

function PostSkeleton() {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 rounded-full" />
        <div className="flex-1">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="mt-2 h-3 w-56" />
        </div>
      </div>
      <Skeleton className="mt-5 h-5 w-3/4" />
      <Skeleton className="mt-3 h-3.5 w-full" />
      <Skeleton className="mt-2 h-3.5 w-5/6" />
      <Skeleton className="mt-4 aspect-[16/9] w-full rounded-xl" />
    </div>
  );
}

function SoftWall({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ y: "120%" }}
      animate={{ y: 0 }}
      exit={{ y: "120%" }}
      transition={{ duration: 0.55, ease: EASE }}
      className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-xl rounded-2xl bg-ink p-5 text-ink-foreground shadow-2xl lg:bottom-6"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={m.wall_dismiss()}
        className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
      >
        <X className="size-4" />
      </button>
      <p className="pr-8 font-heading text-lg font-bold">{m.wall_title()}</p>
      <p className="mt-1 text-sm text-white/65">{m.wall_body()}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild className="rounded-full bg-teal text-obsidian hover:bg-teal/90">
          <Link to="/signup">{m.nav_signup()}</Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          className="rounded-full text-white hover:bg-white/10 hover:text-white"
        >
          <Link to="/login">{m.nav_login()}</Link>
        </Button>
      </div>
    </motion.div>
  );
}

/** Repost com comentário (estilo X): o comentário em cima, a publicação original embebida. */
function RepostCard({
  comment,
  by,
  at,
  item,
}: {
  comment: string;
  by: string;
  at: string;
  item: FeedItem;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border bg-card p-4 sm:p-5"
    >
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Repeat2 className="size-4 text-teal-ink" /> {m.repost_by({ name: by })} ·{" "}
        {formatRelative(at)}
      </p>
      {comment && <p className="mt-2 text-[15px] leading-relaxed">{comment}</p>}
      <div className="mt-3 overflow-hidden rounded-xl border">
        <CompactPost item={item} />
      </div>
    </motion.article>
  );
}

function ShortcutsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const keys: [string, string][] = [
    ["J", m.kbd_next()],
    ["K", m.kbd_prev()],
    ["L", m.kbd_react()],
    ["O / Enter", m.kbd_open()],
    ["/", m.kbd_search()],
    ["?", m.kbd_help()],
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogTitle className="font-heading text-lg font-bold">{m.kbd_title()}</DialogTitle>
        <DialogDescription>{m.kbd_body()}</DialogDescription>
        <ul className="flex flex-col divide-y">
          {keys.map(([k, label]) => (
            <li key={k} className="flex items-center justify-between py-2.5 text-sm">
              <span>{label}</span>
              <kbd className="rounded-md border bg-muted px-2 py-0.5 font-mono text-xs">{k}</kbd>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function Feed() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const session = useSession();
  const requireAuth = useRequireAuth();
  const view = useFeedView();
  const reactions = useMyReactions();
  const reposts = useReposts();
  const tab = search.tab ?? "for_you";
  const topics = useInterestTopics();
  const filters = {
    tab,
    category: search.cat ?? null,
    q: search.q ?? "",
    interests: { categories: topics.categories, provinces: topics.provinces },
  };
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useFeed(filters);
  const posts = data?.pages.flatMap((p) => p.items) ?? [];
  const pristine = tab === "for_you" && !search.cat && !search.q;

  // Scroll infinito
  const sentinel = useRef<HTMLDivElement>(null);
  const nearEnd = useInView(sentinel, { margin: "0px 0px 800px 0px" });
  useEffect(() => {
    if (nearEnd && hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [nearEnd, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Feed "ao vivo"
  const [incomingReady, setIncomingReady] = useState(false);
  const [showIncoming, setShowIncoming] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setIncomingReady(true), 18_000);
    return () => clearTimeout(id);
  }, []);

  // Convite para criar conta
  const wallMarker = useRef<HTMLDivElement>(null);
  const pastThird = useInView(wallMarker, { once: true });
  const [wallDismissed, setWallDismissed] = useState(false);
  const showWall = !session && pastThird && !wallDismissed;

  const setSearch = (patch: Partial<FeedSearch>) =>
    void navigate({ search: (prev) => ({ ...prev, ...patch }), resetScroll: false });
  const visible = pristine && showIncoming ? [...incomingItems, ...posts] : posts;

  // Atalhos de teclado (estilo X): j/k navegar, l reagir, o/Enter abrir, / pesquisar, ? ajuda
  const [focused, setFocused] = useState(-1);
  const [shortcuts, setShortcuts] = useState(false);
  const focusPost = useCallback((i: number) => {
    setFocused(i);
    document
      .querySelector(`[data-feed-post="${i}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest("input, textarea, [contenteditable=true], [role=dialog]") ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      const item = visible[focused];
      if (e.key === "j") focusPost(Math.min(visible.length - 1, focused + 1));
      else if (e.key === "k") focusPost(Math.max(0, focused - 1));
      else if (e.key === "l" && item) {
        const run = () => setReaction(item.id, reactions[item.id] ? null : "interest");
        if (requireAuth("interest", run)) run();
      } else if ((e.key === "o" || e.key === "Enter") && item && item.kind !== "mission") {
        void navigate({ to: "/d/$slug", params: { slug: item.slug } });
      } else if (e.key === "/") {
        e.preventDefault();
        document
          .querySelector<HTMLInputElement>('header input[type="search"], header form input')
          ?.focus();
      } else if (e.key === "?") setShortcuts(true);
      else return;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, focused, focusPost, reactions, requireAuth, navigate]);

  const grid = view === "grid";
  const allItems = allFeedItems();

  return (
    <div
      className={`grid gap-6 ${grid ? "" : "lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[260px_minmax(0,1fr)_300px]"}`}
    >
      {!grid && (
        <aside className="hidden xl:block">
          <div className="sticky top-22">
            <LeftRail onCategory={(c) => setSearch({ cat: c })} />
          </div>
        </aside>
      )}

      <div
        className={`mx-auto flex w-full min-w-0 flex-col gap-5 ${grid ? "max-w-7xl" : "max-w-[640px]"}`}
      >
        {!grid && <Composer />}
        {pristine && !grid && <Highlights />}

        {/* Separadores, filtros e vista */}
        <div className="sticky top-16 z-30 -mx-4 bg-muted/80 px-4 pt-2 pb-3 backdrop-blur-md sm:mx-0 sm:rounded-b-2xl sm:px-1 dark:bg-background/85">
          <div className="flex items-center gap-2">
            <div className="flex flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
              {TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSearch({ tab: t === "for_you" ? undefined : t })}
                  className={`relative shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${tab === t ? "font-medium text-background" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {tab === t && (
                    <motion.span
                      layoutId="feed-tab"
                      className="absolute inset-0 rounded-full bg-foreground"
                      transition={{ duration: 0.35, ease: EASE }}
                    />
                  )}
                  <span className="relative">{TAB_LABEL[t]()}</span>
                </button>
              ))}
            </div>
            <div
              className="flex shrink-0 items-center rounded-full border bg-card p-0.5"
              role="toolbar"
              aria-label={m.view_label()}
            >
              {VIEWS.map(({ id, icon: Icon, label }) => (
                <Tooltip key={id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-pressed={view === id}
                      aria-label={label()}
                      onClick={() => setFeedView(id)}
                      className={`relative flex size-8 items-center justify-center rounded-full ${view === id ? "text-background" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      {view === id && (
                        <motion.span
                          layoutId="feed-view"
                          className="absolute inset-0 rounded-full bg-foreground"
                        />
                      )}
                      <Icon className="relative size-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{label()}</TooltipContent>
                </Tooltip>
              ))}
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setShortcuts(true)}
                  aria-label={m.kbd_title()}
                  className="hidden size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-card hover:text-foreground md:flex"
                >
                  <Keyboard className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{m.kbd_title()} (?)</TooltipContent>
            </Tooltip>
          </div>
          {(search.cat || search.q) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {search.cat && (
                <button
                  type="button"
                  onClick={() => setSearch({ cat: undefined })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-teal/15 px-3 py-1 text-sm text-teal-ink"
                >
                  {categoryLabel(search.cat)} <X className="size-3.5" />
                </button>
              )}
              {search.q && (
                <button
                  type="button"
                  onClick={() => setSearch({ q: undefined })}
                  className="inline-flex items-center gap-1.5 rounded-full bg-foreground/10 px-3 py-1 text-sm"
                >
                  “{search.q}” <X className="size-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        <AnimatePresence>
          {pristine && incomingReady && !showIncoming && (
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16 }}
              className="sticky top-32 z-30 -mb-3 flex justify-center"
            >
              <button
                type="button"
                onClick={() => {
                  setShowIncoming(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-full bg-teal px-4 py-2 text-sm font-medium text-obsidian shadow-[0_10px_30px_-10px_rgba(0,199,183,0.8)]"
              >
                <ArrowUp className="size-4" />{" "}
                {m.new_posts({ count: String(incomingItems.length) })}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reposts do utilizador, no topo */}
        {pristine &&
          view === "list" &&
          reposts.map((r) => {
            const item = allItems.find((i) => i.id === r.itemId);
            return item ? (
              <RepostCard key={r.id} comment={r.comment} by={r.by} at={r.at} item={item} />
            ) : null;
          })}

        {isLoading ? (
          grid ? (
            <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 xl:columns-5">
              {Array.from({ length: 10 }, (_, i) => (
                <Skeleton
                  key={`g-${i}`}
                  className={`mb-4 w-full rounded-2xl ${i % 3 === 0 ? "h-72" : i % 3 === 1 ? "h-56" : "h-64"}`}
                />
              ))}
            </div>
          ) : (
            <>
              <PostSkeleton />
              <PostSkeleton />
            </>
          )
        ) : visible.length === 0 ? (
          <EmptyState title={m.discover_empty_title()} body={m.feed_empty()} />
        ) : grid ? (
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 xl:columns-5">
            {visible.map((item, i) => (
              <div key={item.id}>
                <PinCard item={item} />
                {i === 5 && <div ref={wallMarker} />}
              </div>
            ))}
          </div>
        ) : view === "compact" ? (
          <div className="divide-y overflow-hidden rounded-2xl border bg-card">
            {visible.map((item, i) => (
              <div key={item.id} data-feed-post={i}>
                <CompactPost item={item} focused={focused === i} />
                {i === 4 && <div ref={wallMarker} />}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {visible.map((item, i) => (
              <div key={item.id} data-feed-post={i} className="scroll-mt-40">
                <FeedPost item={item} focused={focused === i} />
                {i === 2 && <div ref={wallMarker} />}
              </div>
            ))}
          </div>
        )}

        <div ref={sentinel} />
        {isFetchingNextPage && !grid && <PostSkeleton />}
        {!isLoading && !hasNextPage && visible.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-10 text-center"
          >
            <span className="font-heading text-4xl font-extrabold text-teal">?</span>
            <p className="mt-3 font-heading text-lg font-bold">{m.feed_end_title()}</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">{m.feed_end_body()}</p>
            <Button
              className="mt-5 rounded-full"
              onClick={() => {
                const run = () => navigate({ to: "/discoveries/new" });
                if (requireAuth("compose", run)) void run();
              }}
            >
              <Plus /> {m.nav_new_discovery()}
            </Button>
          </motion.div>
        )}
      </div>

      {!grid && (
        <aside className="hidden lg:block">
          <div className="sticky top-22">
            <RightRail onCategory={(c) => setSearch({ cat: c })} />
          </div>
        </aside>
      )}

      <AnimatePresence>
        {showWall && <SoftWall onClose={() => setWallDismissed(true)} />}
      </AnimatePresence>
      <ShortcutsDialog open={shortcuts} onOpenChange={setShortcuts} />
    </div>
  );
}
