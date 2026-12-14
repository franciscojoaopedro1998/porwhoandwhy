import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { motion } from "motion/react";
import type { Discovery } from "#/features/types";
import { m } from "#/paraglide/messages";
import { CategoryTag, Ref, StatusBadge } from "./primitives";

export function DiscoveryCard({
  discovery,
  showAuthor,
}: {
  discovery: Discovery;
  showAuthor?: boolean;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-xl border bg-card p-5 transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(16,16,16,0.35)]"
    >
      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={discovery.status} />
        {discovery.ref && <Ref value={discovery.ref} />}
      </div>
      <h3 className="mt-4 font-heading text-lg leading-snug font-bold">
        <Link
          to="/discoveries/$id"
          params={{ id: discovery.id }}
          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none"
        >
          {discovery.title}
        </Link>
      </h3>
      {discovery.summary && (
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{discovery.summary}</p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5 text-xs text-muted-foreground">
        <CategoryTag category={discovery.category} />
        {discovery.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" /> {discovery.location.label}
          </span>
        )}
        {showAuthor && <span>· {m.discover_by({ name: discovery.author.name })}</span>}
        <ArrowUpRight className="ml-auto size-4 text-foreground opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
      </div>
    </motion.article>
  );
}
