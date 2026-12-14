import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useExperience, useInterestTopics, useProfileSettings } from "#/features/account";
import { useSession } from "#/features/session";
import { m } from "#/paraglide/messages";

/**
 * O registo é rápido (< 30 s); o resto completa-se aqui. Desaparece quando está tudo feito (ou se for fechado).
 */
export function CompleteProfileCard() {
  const session = useSession();
  const interests = useInterestTopics();
  const experience = useExperience();
  const profile = useProfileSettings();
  const [hidden, setHidden] = useState(false);
  if (!session || hidden) return null;

  const items = [
    { done: session.nameSet, label: m.complete_name(), to: "/settings" as const },
    {
      done: session.hasPassword || session.user.provider !== "email",
      label: m.complete_password(),
      to: "/settings" as const,
    },
    {
      done: interests.categories.length > 0,
      label: m.complete_interests(),
      to: "/welcome" as const,
    },
    { done: experience.level !== null, label: m.complete_experience(), to: "/welcome" as const },
    { done: profile.bio.trim().length > 0, label: m.complete_bio(), to: "/settings" as const },
  ];
  const done = items.filter((i) => i.done).length;
  if (done === items.length) return null;
  const percent = Math.round((done / items.length) * 100);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-2xl border border-teal/30 bg-teal/[0.05] p-5 sm:p-6"
    >
      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label={m.wall_dismiss()}
        className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
      >
        <X className="size-4" />
      </button>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative size-16 shrink-0">
          <svg viewBox="0 0 40 40" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="20" cy="20" r="16" fill="none" strokeWidth="4" className="stroke-muted" />
            <motion.circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              className="stroke-teal"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: percent / 100 }}
              transition={{ duration: 1 }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-heading text-sm font-extrabold">
            {percent}%
          </span>
        </div>
        <div className="min-w-0 flex-1 pr-6">
          <h2 className="font-heading text-lg font-bold">{m.complete_title()}</h2>
          <p className="text-sm text-muted-foreground">{m.complete_body()}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {items.map((item) => (
              <li key={item.label}>
                {item.done ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal/15 px-3 py-1 text-xs text-teal-ink line-through">
                    <Check className="size-3" /> {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1 rounded-full border bg-card px-3 py-1 text-xs font-medium transition-colors hover:border-teal"
                  >
                    {item.label} <ArrowRight className="size-3" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.section>
  );
}
