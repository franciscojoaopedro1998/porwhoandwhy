import { ArrowLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { m } from "#/paraglide/messages";

const EASE = [0.22, 1, 0.36, 1] as const;

/** 404 da landing: "4?4" com o ponto de interrogação a oscilar, tudo centrado no ecrã. */
export function NotFound() {
  const reduce = useReducedMotion();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <motion.p
        initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease: EASE }}
        className="font-heading text-[clamp(7rem,26vw,14rem)] leading-none font-extrabold tracking-[-0.06em]"
      >
        4
        <motion.span
          className="inline-block text-teal"
          animate={reduce ? undefined : { rotate: [0, -12, 10, 0] }}
          transition={{ duration: 2.4, repeat: Number.POSITIVE_INFINITY, repeatDelay: 1.2 }}
        >
          ?
        </motion.span>
        4
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
        className="flex max-w-lg flex-col items-center"
      >
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-teal-ink">
          {m.notfound_kicker()}
        </p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{m.notfound_title()}</h1>
        <p className="mt-3 text-muted-foreground">{m.notfound_body()}</p>
        <a
          href="/"
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 font-medium text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> {m.notfound_back()}
        </a>
      </motion.div>
    </main>
  );
}
