import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Lock, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "#/components/ui/dialog";
import type { FeedItem } from "#/features/feed-data";
import { m } from "#/paraglide/messages";
import { EvidenceArt } from "../EvidenceArt";

/** Galeria de evidências em ecrã inteiro (setas, teclado, miniaturas). Sem acesso, as imagens ficam esbatidas. */
export function Lightbox({
  item,
  index,
  unlocked,
  onIndex,
  onClose,
}: {
  item: FeedItem;
  index: number | null;
  unlocked: boolean;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const total = item.evidence.length;
  const current = index === null ? null : item.evidence[index];

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onIndex((index + 1) % total);
      if (e.key === "ArrowLeft") onIndex((index - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, onIndex]);

  return (
    <Dialog open={index !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl gap-0 overflow-hidden border-0 bg-black p-0 text-white [&>button]:hidden">
        <DialogTitle className="sr-only">{item.title}</DialogTitle>
        <DialogDescription className="sr-only">{m.locked_evidence()}</DialogDescription>
        <div className="flex items-center justify-between px-4 py-3">
          <p className="truncate text-sm font-medium">{item.title}</p>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-white/60">
              {(index ?? 0) + 1} / {total}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={m.nav_close()}
              className="flex size-9 items-center justify-center rounded-full hover:bg-white/10"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
        <div className="relative aspect-[16/10] bg-black">
          <AnimatePresence mode="wait">
            {current && (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0"
              >
                <EvidenceArt
                  seed={current.id}
                  kind={current.kind}
                  className={`h-full w-full ${unlocked ? "" : "scale-110 blur-xl"}`}
                />
              </motion.div>
            )}
          </AnimatePresence>
          {!unlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/40 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-white/10 backdrop-blur">
                <Lock className="size-6" />
              </span>
              <p className="max-w-xs text-sm text-white/80">{m.lightbox_locked()}</p>
              <Link
                to="/d/$slug"
                params={{ slug: item.slug }}
                onClick={onClose}
                className="rounded-full bg-teal px-5 py-2 text-sm font-semibold text-obsidian"
              >
                {m.action_view_data()}
              </Link>
            </div>
          )}
          {total > 1 && index !== null && (
            <>
              <button
                type="button"
                aria-label={m.back()}
                onClick={() => onIndex((index - 1 + total) % total)}
                className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 backdrop-blur hover:bg-white/20"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                aria-label={m.continue()}
                onClick={() => onIndex((index + 1) % total)}
                className="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 backdrop-blur hover:bg-white/20"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
        </div>
        <div className="flex gap-2 overflow-x-auto p-3">
          {item.evidence.map((e, i) => (
            <button
              key={e.id}
              type="button"
              onClick={() => onIndex(i)}
              aria-label={`${i + 1}`}
              className={`relative size-16 shrink-0 overflow-hidden rounded-lg ring-2 ${i === index ? "ring-teal" : "ring-transparent opacity-60 hover:opacity-100"}`}
            >
              <EvidenceArt
                seed={e.id}
                kind={e.kind}
                className={`h-full w-full [&>span]:hidden ${unlocked ? "" : "blur-sm"}`}
              />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
