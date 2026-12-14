import { motion } from "motion/react";
import { EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";

function Card({
  index,
  title,
  body,
  example,
  dark,
}: {
  index: number;
  title: string;
  body: string;
  example: string;
  dark?: boolean;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1, ease: EASE, delay: index * 0.12 }}
      whileHover={{ y: -8 }}
      className={`group relative flex min-h-[460px] flex-col overflow-hidden rounded-2xl p-8 sm:p-10 ${
        dark
          ? "bg-ink text-ink-foreground dark:border dark:border-white/10"
          : "border bg-background"
      }`}
    >
      {/* Ponto de descoberta que cresce ao passar o cursor */}
      <span
        aria-hidden="true"
        className="absolute -top-24 -right-24 size-48 scale-50 rounded-full bg-teal opacity-0 transition-all duration-700 ease-out group-hover:scale-100 group-hover:opacity-100"
      />
      <span className="relative font-mono text-sm text-teal">0{index + 1}</span>
      <h3 className="relative mt-auto font-heading text-4xl leading-[1] font-extrabold tracking-tight sm:text-5xl">
        {title}
      </h3>
      <p className={`relative mt-5 max-w-md ${dark ? "text-white/70" : "text-muted-foreground"}`}>
        {body}
      </p>
      <p
        className={`relative mt-6 border-t pt-4 font-mono text-xs ${
          dark ? "border-white/15 text-white/60" : "text-muted-foreground"
        }`}
      >
        {example}
      </p>
    </motion.article>
  );
}

export function Paths() {
  return (
    <section className="px-4 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          — {m.paths_label()}
        </p>
        <h2 className="mt-6 max-w-3xl text-4xl leading-[1.05] font-bold sm:text-6xl">
          {m.paths_title()}
        </h2>
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {/* ADR 0012: fichas verificadas primeiro; missões só de verificação de entidades. */}
          <Card
            index={0}
            title={m.path_independent_t()}
            body={m.path_independent_d()}
            example={m.path_independent_eg()}
            dark
          />
          <Card
            index={1}
            title={m.path_missions_t()}
            body={m.path_missions_d()}
            example={m.path_missions_eg()}
          />
        </div>
      </div>
    </section>
  );
}
