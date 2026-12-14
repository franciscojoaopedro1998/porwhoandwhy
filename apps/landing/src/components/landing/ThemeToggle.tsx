import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useTheme } from "#/lib/theme";
import { m } from "#/paraglide/messages";

/** Alterna claro/escuro. O ícone roda ao trocar (sol ↔ lua). */
export function ThemeToggle({ inverted = false }: { inverted?: boolean }) {
  const { resolved, setTheme } = useTheme();
  // O tema real só é conhecido no browser: evita diferença entre SSR e hidratação no ícone.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolved === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? m.theme_light() : m.theme_dark()}
      title={dark ? m.theme_light() : m.theme_dark()}
      className={`relative inline-flex size-10 items-center justify-center overflow-hidden rounded-full transition-colors ${
        inverted ? "hover:bg-white/10" : "hover:bg-muted"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "moon" : "sun"}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="inline-flex"
        >
          {dark ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
