import { Menu, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { useState } from "react";
import { Logo } from "#/components/brand/Logo";
import LocaleSwitcher from "#/components/LocaleSwitcher";
import { APP_URL, EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";
import { ThemeToggle } from "./ThemeToggle";

const links = () => [
  { href: "#manifesto", label: m.nav_manifesto() },
  { href: "#cycle", label: m.nav_cycle() },
  { href: "#capture", label: m.nav_capture() },
  { href: "#network", label: m.nav_network() },
  { href: "#ai", label: m.nav_ai() },
  { href: "#partners", label: m.nav_partners() },
];

/** Barra fixa: esconde ao descer, volta ao subir. Barra de progresso teal no topo. */
export function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(y > previous && y > 240 && !open);
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-teal"
        style={{ scaleX: scrollYProgress }}
      />
      <motion.header
        className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-background/75 backdrop-blur-md"
        animate={{ y: hidden && !reduce ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <a href="#top" className="text-[15px]">
            <Logo />
          </a>
          <ul className="hidden items-center gap-7 lg:flex">
            {links().map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="group relative text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-teal transition-transform duration-300 group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <LocaleSwitcher />
            </div>
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <a
              href={APP_URL}
              className="hidden min-h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-85 sm:inline-flex"
            >
              {m.nav_join()}
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex size-10 items-center justify-center rounded-full hover:bg-muted lg:hidden"
              aria-label={m.nav_menu()}
              aria-expanded={open}
            >
              <Menu className="size-5" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex flex-col bg-ink px-6 py-5 text-ink-foreground"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="flex items-center justify-between">
              <span>
                <Logo tone="inverted" />
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex size-10 items-center justify-center rounded-full hover:bg-white/10"
                aria-label={m.nav_close()}
              >
                <X className="size-5" />
              </button>
            </div>
            <ul className="mt-14 flex flex-col gap-2">
              {links().map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.6, ease: EASE }}
                >
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="font-heading text-4xl font-bold tracking-tight"
                  >
                    <span className="mr-3 font-mono text-sm text-teal">0{i + 1}</span>
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex items-center justify-between">
              <div className="flex items-center gap-1">
                <LocaleSwitcher inverted />
                <ThemeToggle inverted />
              </div>
              <a
                href={APP_URL}
                className="inline-flex min-h-11 items-center rounded-full bg-teal px-6 font-medium text-obsidian"
              >
                {m.nav_join()}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
