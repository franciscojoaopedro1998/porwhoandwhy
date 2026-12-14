import {
  ANGOLA_PROVINCES,
  DISCOVERY_CATEGORIES,
  type DiscoveryCategory,
  type Province,
} from "@pww/shared";
import { Check, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { categoryLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors ${
        active
          ? "border-foreground bg-foreground text-background"
          : "bg-card hover:border-foreground/30"
      }`}
    >
      {active && <Check className="size-3.5" />}
      {children}
    </motion.button>
  );
}

/** Escolha de interesses: categorias e províncias. Personalizam o "Para ti" sem esconder o resto do feed. */
export function InterestsPicker({
  categories,
  provinces,
  onChange,
}: {
  categories: DiscoveryCategory[];
  provinces: Province[];
  onChange: (value: { categories: DiscoveryCategory[]; provinces: Province[] }) => void;
}) {
  const toggle = <T,>(list: T[], value: T) =>
    list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm font-medium">{m.interests_categories()}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DISCOVERY_CATEGORIES.map((c) => (
            <Chip
              key={c}
              active={categories.includes(c)}
              onClick={() => onChange({ categories: toggle(categories, c), provinces })}
            >
              {categoryLabel(c)}
            </Chip>
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium">{m.interests_provinces()}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ANGOLA_PROVINCES.map((p) => (
            <Chip
              key={p}
              active={provinces.includes(p)}
              onClick={() => onChange({ categories, provinces: toggle(provinces, p) })}
            >
              <MapPin className="size-3" /> {p}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}
