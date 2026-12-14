import type { EvidenceKind } from "@pww/shared";
import { FileText, Film, ImageIcon, Mic, NotebookPen } from "lucide-react";
import { cn } from "#/lib/utils";

const ICON = {
  photo: ImageIcon,
  video: Film,
  audio: Mic,
  document: FileText,
  note: NotebookPen,
  link: FileText,
};

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/**
 * Ilustração editorial determinística para uma evidência (sem fotografias reais em modo demonstração):
 * composição geométrica plana com as cores da marca, diferente para cada evidência.
 */
export function EvidenceArt({
  seed,
  kind,
  className,
}: {
  seed: string;
  kind: EvidenceKind;
  className?: string;
}) {
  const h = hash(seed);
  const pick = (n: number, shift: number) => ((h >>> shift) % n) / n;
  const Icon = ICON[kind];
  const cx = 20 + pick(60, 2) * 60;
  const cy = 25 + pick(50, 7) * 50;
  const r = 14 + pick(20, 11) * 20;
  const angle = Math.round(pick(90, 15) * 90) - 45;
  const horizon = 55 + pick(30, 19) * 30;

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <rect
          x="0"
          y={horizon}
          width="100"
          height={100 - horizon}
          className="fill-foreground/[0.06]"
        />
        <circle cx={cx} cy={cy} r={r} className="fill-teal/70" />
        <rect
          x={cx - 18}
          y={horizon - 22}
          width="36"
          height="44"
          rx="2"
          transform={`rotate(${angle} ${cx} ${horizon})`}
          className="fill-foreground/80"
        />
        <line
          x1="0"
          y1={horizon}
          x2="100"
          y2={horizon}
          className="stroke-foreground/30"
          strokeWidth="0.6"
        />
        {Array.from({ length: 5 }, (_, i) => (
          <circle
            key={`dot-${i}`}
            cx={10 + i * 20}
            cy={12 + ((h >>> (i * 3)) % 20)}
            r="1"
            className="fill-foreground/40"
          />
        ))}
      </svg>
      <span className="absolute top-2 left-2 flex size-7 items-center justify-center rounded-full bg-background/80 backdrop-blur">
        <Icon className="size-3.5" />
      </span>
    </div>
  );
}
