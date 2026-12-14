import { motion } from "motion/react";
import { EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";

export function Problem() {
  const items = [
    m.problem_1(),
    m.problem_2(),
    m.problem_3(),
    m.problem_4(),
    m.problem_5(),
    m.problem_6(),
  ];
  return (
    <section className="bg-muted px-4 py-28 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
            — {m.problem_label()}
          </p>
          <h2 className="mt-6 text-4xl leading-[1.05] font-bold sm:text-5xl">
            {m.problem_title()}
          </h2>
          <p className="mt-6 max-w-md text-lg text-muted-foreground">{m.problem_body()}</p>
        </div>
        <ol className="lg:col-span-7">
          {items.map((item, i) => (
            <motion.li
              key={item}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.9, ease: EASE, delay: (i % 2) * 0.08 }}
              className="group flex items-baseline gap-6 border-t border-foreground/10 py-7 last:border-b"
            >
              <span className="font-mono text-xs text-muted-foreground transition-colors group-hover:text-teal-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-xl font-medium transition-transform duration-500 group-hover:translate-x-2 sm:text-2xl">
                {item}
              </span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
