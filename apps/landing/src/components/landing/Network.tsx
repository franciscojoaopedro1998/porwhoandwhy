import { motion } from "motion/react";
import { useState } from "react";
import { EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";

/** Papéis da rede: linhas grandes; ao passar (ou tocar) abre a descrição e a barra teal acompanha. */
export function Network() {
  const roles = [
    { t: m.role_member_t(), d: m.role_member_d() },
    { t: m.role_explorer_t(), d: m.role_explorer_d() },
    { t: m.role_field_t(), d: m.role_field_d() },
    { t: m.role_org_t(), d: m.role_org_d() },
    { t: m.role_partner_t(), d: m.role_partner_d() },
  ];
  const [active, setActive] = useState(0);

  return (
    <section id="network" className="bg-muted px-4 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          — {m.network_label()}
        </p>
        <h2 className="mt-6 max-w-3xl text-4xl leading-[1.05] font-bold sm:text-6xl">
          {m.network_title()}
        </h2>
        <ul className="mt-14">
          {roles.map((role, i) => {
            const open = active === i;
            return (
              <li key={role.t} className="relative border-t border-foreground/10 last:border-b">
                {open && (
                  <motion.span
                    layoutId="role-bar"
                    className="absolute top-0 left-0 h-full w-1 bg-teal"
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                )}
                <button
                  type="button"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  aria-expanded={open}
                  className="grid w-full grid-cols-[auto_1fr] items-baseline gap-x-6 py-7 pl-6 text-left sm:grid-cols-[4rem_1fr_1.2fr]"
                >
                  <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                  <span
                    className={`font-heading text-3xl font-extrabold tracking-tight transition-colors duration-300 sm:text-5xl ${
                      open ? "text-foreground" : "text-foreground/35"
                    }`}
                  >
                    {role.t}
                  </span>
                  <motion.span
                    initial={false}
                    animate={{ opacity: open ? 1 : 0, height: open ? "auto" : 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="col-span-2 overflow-hidden text-muted-foreground sm:col-span-1 sm:text-lg"
                  >
                    <span className="block pt-3 sm:pt-0">{role.d}</span>
                  </motion.span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
