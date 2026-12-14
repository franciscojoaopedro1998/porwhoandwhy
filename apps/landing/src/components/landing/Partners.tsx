import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { CONTACT_URL, EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";
import { Magnetic } from "./Magnetic";

export function Partners() {
  const types = [
    m.partner_type_1(),
    m.partner_type_2(),
    m.partner_type_3(),
    m.partner_type_4(),
    m.partner_type_5(),
    m.partner_type_6(),
    m.partner_type_7(),
    m.partner_type_8(),
  ];
  return (
    <section id="partners" className="bg-muted px-4 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          — {m.partners_label()}
        </p>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <h2 className="text-4xl leading-[1.05] font-bold sm:text-6xl">{m.partners_title()}</h2>
          <div>
            <p className="text-lg text-muted-foreground">{m.partners_body()}</p>
            <Magnetic
              href={CONTACT_URL}
              className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 font-medium text-primary-foreground"
            >
              {m.partners_cta()}
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Magnetic>
            <p className="mt-4 text-xs text-muted-foreground">{m.partners_note()}</p>
          </div>
        </div>
        <ul className="mt-14 flex flex-wrap gap-3">
          {types.map((type, i) => (
            <motion.li
              key={type}
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.6, ease: EASE }}
              className="rounded-full border border-foreground/15 bg-background px-5 py-3 text-sm font-medium transition-colors hover:border-teal hover:text-teal-ink"
            >
              {type}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
