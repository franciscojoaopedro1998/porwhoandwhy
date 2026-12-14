import { motion } from "motion/react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import type { FeedAuthor } from "#/features/feed-data";
import { createLocalStore, useLocalStore } from "#/features/local-store";
import { profiles } from "#/features/profiles";
import { credibility } from "#/lib/credibility";
import { m } from "#/paraglide/messages";

const letters = (name: string) =>
  name
    .replace(/\(.*\)/, "")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function AuthorAvatar({ author, className }: { author: FeedAuthor; className?: string }) {
  const org = author.role === "organization" || author.role === "operations";
  return (
    <Avatar className={`${className ?? "size-10"} ${org ? "rounded-lg" : ""}`}>
      <AvatarFallback
        className={`text-xs font-semibold ${
          author.role === "operations"
            ? "rounded-lg bg-teal text-obsidian"
            : org
              ? "rounded-lg bg-ink text-ink-foreground"
              : "bg-muted text-foreground"
        }`}
      >
        {letters(author.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export const credibilityOf = (slug: string) => {
  const p = profiles.find((x) => x.slug === slug);
  return p && p.role !== "organization" && p.role !== "operations" ? credibility(p).score : null;
};

/** Avatar com anel de credibilidade (0–100) à volta — a reputação vê-se logo no feed. */
export function CredibilityAvatar({ author, size = 44 }: { author: FeedAuthor; size?: number }) {
  const score = credibilityOf(author.slug);
  const r = size / 2 - 1.5;
  const c = 2 * Math.PI * r;
  return (
    <span
      className="relative inline-flex shrink-0"
      style={{ width: size, height: size }}
      title={score !== null ? m.cred_ring({ score: String(score) }) : undefined}
    >
      {score !== null && (
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="absolute inset-0 -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth="2.5"
            className="stroke-muted"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="stroke-teal"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            whileInView={{ strokeDashoffset: c * (1 - score / 100) }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          />
        </svg>
      )}
      <span className="absolute inset-[4px] flex">
        <AuthorAvatar author={author} className="size-full" />
      </span>
    </span>
  );
}

export const shareLink = async (path: string) => {
  try {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    toast.success(m.link_copied());
  } catch {
    toast(path);
  }
};

/** Publicações ocultadas pelo utilizador ("Não me interessa"). */
const hidden = createLocalStore<string[]>("pww-demo-hidden-v1", []);
export const useHidden = () => useLocalStore(hidden);
export const hidePost = (id: string) => hidden.set((prev) => [...prev, id]);
export const unhidePost = (id: string) => hidden.set((prev) => prev.filter((x) => x !== id));
