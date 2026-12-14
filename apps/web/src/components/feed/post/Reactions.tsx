import { Link } from "@tanstack/react-router";
import { BadgeCheck, ShoppingCart, Sparkles, ThumbsUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentType, useRef, useState } from "react";
import { toast } from "sonner";
import { useRequireAuth } from "#/components/auth/AuthPrompt";
import type { FeedItem } from "#/features/feed-data";
import {
  REACTIONS,
  type Reaction,
  reactionCounts,
  reactorsFor,
  setReaction,
  useMyReactions,
} from "#/features/social";
import { formatCompact } from "#/lib/format";
import { m } from "#/paraglide/messages";

export const REACTION_META: Record<
  Reaction,
  { icon: ComponentType<{ className?: string }>; label: () => string; chip: string; text: string }
> = {
  interest: {
    icon: Sparkles,
    label: m.reaction_interest,
    chip: "bg-teal text-obsidian",
    text: "text-teal-ink",
  },
  useful: {
    icon: ThumbsUp,
    label: m.reaction_useful,
    chip: "bg-sky-500 text-white",
    text: "text-sky-600 dark:text-sky-400",
  },
  confirm: {
    icon: BadgeCheck,
    label: m.reaction_confirm,
    chip: "bg-emerald-600 text-white",
    text: "text-emerald-700 dark:text-emerald-400",
  },
  buy: {
    icon: ShoppingCart,
    label: m.reaction_buy,
    chip: "bg-amber-500 text-obsidian",
    text: "text-amber-700 dark:text-amber-400",
  },
};

/** Botão de reacção: clique = "Interessa-me" (ou retira); manter o cursor/pressionar = escolher a reacção. */
export function ReactionButton({ item, compact = false }: { item: FeedItem; compact?: boolean }) {
  const mine = useMyReactions()[item.id];
  const requireAuth = useRequireAuth();
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const options = REACTIONS.filter((r) => item.kind !== "mission" || r !== "buy");

  const choose = (r: Reaction | null) => {
    const run = () => {
      setReaction(item.id, r);
      if (r === "confirm") toast.success(m.reaction_confirm_toast());
      if (r === "buy") toast.success(m.reaction_buy_toast());
    };
    if (requireAuth("interest", run)) run();
    setOpen(false);
  };
  const openSoon = () => {
    timer.current = setTimeout(() => setOpen(true), 380);
  };
  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  const Icon = REACTION_META[mine ?? "interest"].icon;

  return (
    <fieldset
      aria-label={m.reaction_interest()}
      className="relative m-0 min-w-0 border-0 p-0"
      onMouseEnter={openSoon}
      onMouseLeave={() => {
        cancel();
        setOpen(false);
      }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="absolute bottom-full left-0 z-20 mb-2 flex gap-1 rounded-full border bg-popover p-1.5 shadow-xl"
            role="menu"
          >
            {options.map((r, i) => {
              const meta = REACTION_META[r];
              const RIcon = meta.icon;
              return (
                <motion.button
                  key={r}
                  type="button"
                  role="menuitem"
                  title={meta.label()}
                  aria-label={meta.label()}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={{ scale: 1.25, y: -4 }}
                  onClick={() => choose(mine === r ? null : r)}
                  className={`group relative flex size-10 items-center justify-center rounded-full ${meta.chip}`}
                >
                  <RIcon className="size-5" />
                  <span className="pointer-events-none absolute -top-8 rounded-md bg-foreground px-2 py-0.5 text-[10px] whitespace-nowrap text-background opacity-0 transition-opacity group-hover:opacity-100">
                    {meta.label()}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => choose(mine ? null : "interest")}
        onTouchStart={openSoon}
        onTouchEnd={cancel}
        aria-pressed={Boolean(mine)}
        aria-haspopup="menu"
        className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 text-sm transition-colors hover:bg-muted ${
          mine
            ? `font-medium ${REACTION_META[mine].text}`
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <motion.span
          key={mine ?? "none"}
          animate={mine ? { scale: [1, 1.4, 1], rotate: [0, -12, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="inline-flex"
        >
          <Icon className={`size-[18px] ${mine ? "fill-current/20" : ""}`} />
        </motion.span>
        {!compact && (
          <span className="hidden sm:inline">
            {mine ? REACTION_META[mine].label() : m.reaction_interest()}
          </span>
        )}
      </button>
    </fieldset>
  );
}

/** Resumo estilo LinkedIn: ícones das reacções principais + "Rosa, Joel e 126 outros". */
export function ReactionSummary({
  item,
  questions,
  onQuestions,
}: {
  item: FeedItem;
  questions: number;
  onQuestions: () => void;
}) {
  const mine = useMyReactions()[item.id];
  const { total, top } = reactionCounts(item, mine);
  const names = reactorsFor(item);
  if (!total && !questions) return null;
  return (
    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
      {total > 0 ? (
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="flex -space-x-1">
            {top.map((r) => {
              const RIcon = REACTION_META[r].icon;
              return (
                <span
                  key={r}
                  className={`flex size-5 items-center justify-center rounded-full ring-2 ring-card ${REACTION_META[r].chip}`}
                >
                  <RIcon className="size-3" />
                </span>
              );
            })}
          </span>
          <span className="truncate">
            {mine ? `${m.reaction_you()}, ` : ""}
            {names.map((p, i) => (
              <span key={p.id}>
                <Link to="/u/$slug" params={{ slug: p.slug }} className="hover:underline">
                  {p.name.split(" ")[0]}
                </Link>
                {i < names.length - 1 ? ", " : ""}
              </span>
            ))}{" "}
            {m.reaction_and_others({
              count: formatCompact(Math.max(0, total - names.length - (mine ? 1 : 0))),
            })}
          </span>
        </span>
      ) : (
        <span />
      )}
      {questions > 0 && (
        <button type="button" onClick={onQuestions} className="shrink-0 hover:underline">
          {m.qa_count({ count: String(questions) })}
        </button>
      )}
    </div>
  );
}
