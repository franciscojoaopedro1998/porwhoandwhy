import type { Province } from "@pww/shared";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import { itemsFor } from "#/features/explore";

/**
 * Mapa-mosaico de Angola: cada província é um mosaico posicionado aproximadamente no lugar geográfico
 * (cartograma, não um mapa exacto). Clicável, acessível (botões com estado) e animado.
 */
const TILES: { p: Province; col: number; row: number; abbr: string }[] = [
  { p: "Cabinda", col: 0, row: 0, abbr: "CAB" },
  { p: "Zaire", col: 1, row: 1, abbr: "ZAI" },
  { p: "Uíge", col: 2, row: 1, abbr: "UIG" },
  { p: "Luanda", col: 0, row: 2, abbr: "LUA" },
  { p: "Bengo", col: 1, row: 2, abbr: "BGO" },
  { p: "Cuanza Norte", col: 2, row: 2, abbr: "CNO" },
  { p: "Malanje", col: 3, row: 2, abbr: "MAL" },
  { p: "Lunda Norte", col: 4, row: 2, abbr: "LNO" },
  { p: "Cuanza Sul", col: 0, row: 3, abbr: "CUS" },
  { p: "Icolo e Bengo", col: 1, row: 3, abbr: "ICB" },
  { p: "Bié", col: 2, row: 3, abbr: "BIE" },
  { p: "Lunda Sul", col: 4, row: 3, abbr: "LSU" },
  { p: "Benguela", col: 0, row: 4, abbr: "BGU" },
  { p: "Huambo", col: 1, row: 4, abbr: "HUA" },
  { p: "Moxico", col: 3, row: 3, abbr: "MOX" },
  { p: "Moxico Leste", col: 4, row: 4, abbr: "MXL" },
  { p: "Namibe", col: 0, row: 5, abbr: "NAM" },
  { p: "Huíla", col: 1, row: 5, abbr: "HUI" },
  { p: "Cubango", col: 2, row: 5, abbr: "CUB" },
  { p: "Cuando", col: 3, row: 5, abbr: "CDO" },
  { p: "Cunene", col: 1, row: 6, abbr: "CNN" },
];

export function ProvinceMap({
  selected,
  onToggle,
}: {
  selected: Province[];
  onToggle: (p: Province) => void;
}) {
  return (
    <div
      className="grid grid-cols-5 gap-1.5 sm:gap-2"
      style={{ gridTemplateRows: "repeat(7, minmax(0, 1fr))" }}
    >
      {TILES.map(({ p, col, row, abbr }, i) => {
        const active = selected.includes(p);
        const count = itemsFor({ province: p }).length;
        return (
          <motion.button
            key={p}
            type="button"
            onClick={() => onToggle(p)}
            aria-pressed={active}
            aria-label={p}
            title={p}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.02 * i, type: "spring", stiffness: 300, damping: 22 }}
            whileHover={{ scale: 1.06, zIndex: 2 }}
            whileTap={{ scale: 0.95 }}
            style={{ gridColumn: col + 1, gridRow: row + 1 }}
            className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-center transition-colors ${
              active
                ? "border-transparent bg-teal text-obsidian shadow-[0_10px_24px_-12px_rgba(0,199,183,0.9)]"
                : "bg-card hover:border-teal"
            }`}
          >
            <span className="font-mono text-[10px] font-bold sm:text-xs">{abbr}</span>
            <span
              className={`hidden px-1 text-[9px] leading-tight sm:block ${active ? "text-obsidian/80" : "text-muted-foreground"}`}
            >
              {p}
            </span>
            {count > 0 && !active && (
              <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-teal" />
            )}
            {active && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-obsidian text-teal"
              >
                <Check className="size-2.5" />
              </motion.span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

export const ALL_TILES_PROVINCES = TILES.map((t) => t.p);
