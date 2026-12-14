import { Info, Star } from "lucide-react";
import { motion } from "motion/react";
import { Tooltip, TooltipContent, TooltipTrigger } from "#/components/ui/tooltip";
import type { Profile } from "#/features/profiles";
import { type CredibilityPart, credibility } from "#/lib/credibility";
import { m } from "#/paraglide/messages";

const EASE = [0.22, 1, 0.36, 1] as const;

const PART_LABEL: Record<CredibilityPart["key"], () => string> = {
  verification: m.cred_verification,
  ratings: m.cred_ratings,
  sales: m.cred_sales,
  missions: m.cred_missions,
  seniority: m.cred_seniority,
};

const LEVEL_LABEL = {
  reference: m.cred_level_reference,
  trusted: m.cred_level_trusted,
  growing: m.cred_level_growing,
  new: m.cred_level_new,
} as const;

export function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={m.rating_aria({ value: value.toFixed(1) })}
    >
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={`star-${i}`} className={`relative ${size}`}>
            <Star className={`absolute inset-0 ${size} text-muted-foreground/30`} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${size} fill-amber-400 text-amber-400`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Índice de credibilidade: anel animado + parcelas com peso (transparente, explicável). */
export function CredibilityCard({ profile }: { profile: Profile }) {
  const { score, level, parts } = credibility(profile);
  const r = 46;
  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-base font-bold">{m.cred_title()}</h2>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground"
              aria-label={m.cred_how()}
            >
              <Info className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-72">{m.cred_how_body()}</TooltipContent>
        </Tooltip>
      </div>
      <div className="mt-5 flex items-center gap-6">
        <div className="relative size-28 shrink-0">
          <svg viewBox="0 0 110 110" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="55" cy="55" r={r} fill="none" strokeWidth="9" className="stroke-muted" />
            <motion.circle
              cx="55"
              cy="55"
              r={r}
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              className="stroke-teal"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: score / 100 }}
              viewport={{ once: true }}
              transition={{ duration: 1.3, ease: EASE }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-3xl font-extrabold">{score}</span>
            <span className="text-[10px] text-muted-foreground">/ 100</span>
          </div>
        </div>
        <div>
          <p className="font-heading text-xl font-bold">{LEVEL_LABEL[level]()}</p>
          <p className="mt-1 text-sm text-muted-foreground">{m.cred_disclaimer()}</p>
        </div>
      </div>
      <ul className="mt-6 flex flex-col gap-3">
        {parts.map((part, i) => (
          <li key={part.key}>
            <div className="flex items-baseline justify-between text-sm">
              <span>{PART_LABEL[part.key]()}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {Math.round(part.value * part.weight)} / {part.weight}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.span
                className="block h-full rounded-full bg-foreground/80"
                initial={{ width: 0 }}
                whileInView={{ width: `${part.value * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: 0.2 + i * 0.08, ease: EASE }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
