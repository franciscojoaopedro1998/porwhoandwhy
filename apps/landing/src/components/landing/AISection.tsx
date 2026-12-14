import { Sparkles } from "lucide-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";

/** Conversa demonstrativa: a pergunta é escrita, o assistente "pensa" e as sugestões aparecem. */
function Chat() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [phase, setPhase] = useState<"idle" | "typing" | "thinking" | "answer">("idle");
  const prompt = m.ai_prompt();
  const suggestions = [m.ai_s1(), m.ai_s2(), m.ai_s3(), m.ai_s4(), m.ai_s5()];

  useEffect(() => {
    if (!inView) return;
    setPhase("typing");
    const t1 = setTimeout(() => setPhase("thinking"), 400 + prompt.length * 28);
    const t2 = setTimeout(() => setPhase("answer"), 1500 + prompt.length * 28);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [inView, prompt.length]);

  return (
    <div ref={ref} className="rounded-2xl border border-white/10 bg-graphite p-5 sm:p-7">
      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
        <span className="flex size-7 items-center justify-center rounded-full bg-teal text-obsidian">
          <Sparkles className="size-3.5" />
        </span>
        <span className="text-sm font-medium">{m.ai_label()}</span>
      </div>

      <div className="flex min-h-[380px] flex-col gap-4 pt-5">
        {phase !== "idle" && (
          <div className="self-end rounded-2xl rounded-br-sm bg-white px-4 py-3 text-sm text-obsidian sm:max-w-[85%]">
            {prompt.split("").map((char, i) => (
              <motion.span
                key={`${char}-${i}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.028, duration: 0.01 }}
              >
                {char}
              </motion.span>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {phase === "thinking" && (
            <motion.div
              key="thinking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex gap-1.5 self-start rounded-2xl bg-white/5 px-4 py-3"
            >
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  className="size-1.5 rounded-full bg-teal"
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    repeat: Number.POSITIVE_INFINITY,
                    duration: 0.8,
                    delay: dot * 0.15,
                  }}
                />
              ))}
            </motion.div>
          )}
          {phase === "answer" && (
            <motion.div key="answer" className="self-start sm:max-w-[90%]">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-teal">
                {m.ai_answer()}
              </p>
              <ul className="flex flex-col gap-2">
                {suggestions.map((s, i) => (
                  <motion.li
                    key={s}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.14, duration: 0.6, ease: EASE }}
                    className="flex gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-white/85"
                  >
                    <span className="font-mono text-teal">{i + 1}</span>
                    {s}
                  </motion.li>
                ))}
              </ul>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="mt-4 border-l-2 border-teal pl-3 text-xs text-white/55"
              >
                {m.ai_rule()}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function AISection() {
  const rules = [m.ai_rule_1(), m.ai_rule_2(), m.ai_rule_3()];
  return (
    <section id="ai" className="bg-ink px-4 py-28 text-ink-foreground sm:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">
            — {m.ai_label()}
          </p>
          <h2 className="mt-6 text-4xl leading-[1.05] font-bold sm:text-6xl">{m.ai_title()}</h2>
          <p className="mt-6 max-w-lg text-lg text-white/65">{m.ai_body()}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {rules.map((rule) => (
              <li
                key={rule}
                className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/80"
              >
                {rule}
              </li>
            ))}
          </ul>
        </div>
        <Chat />
      </div>
    </section>
  );
}
