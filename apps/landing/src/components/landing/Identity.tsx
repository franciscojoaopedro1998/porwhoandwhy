import { BadgeCheck, Check } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { EASE } from "#/lib/motion";
import { m } from "#/paraglide/messages";
import { Logo } from "../brand/Logo";

/** QR ilustrativo (padrão determinístico com os três marcadores de posição). Não é um QR real. */
function IllustrativeQr() {
  const size = 21;
  let seed = 128;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!finder(x, y) && random() > 0.52) cells.push({ x, y });
    }
  }
  const marker = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="currentColor" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="white" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="currentColor" />
    </g>
  );
  return (
    <svg
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      className="size-20 rounded-md bg-white p-1 text-obsidian"
      aria-hidden="true"
    >
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1" height="1" fill="currentColor" />
      ))}
      {marker(0, 0)}
      {marker(size - 7, 0)}
      {marker(0, size - 7)}
    </svg>
  );
}

/** Cartão de membro com inclinação 3D e brilho que segue o cursor. */
function TiltCard() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 150, damping: 18 };
  const rotateX = useSpring(useTransform(py, [0, 1], [12, -12]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-16, 16]), spring);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.16), transparent 45%)`;

  return (
    <div className="[perspective:1200px]">
      <motion.div
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          px.set((event.clientX - rect.left) / rect.width);
          py.set((event.clientY - rect.top) / rect.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, y: 80, rotateZ: -6 }}
        whileInView={{ opacity: 1, y: 0, rotateZ: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE }}
        className="relative mx-auto aspect-[1.586/1] w-full max-w-[520px] overflow-hidden rounded-[1.4rem] bg-ink p-6 text-ink-foreground ring-1 ring-white/5 shadow-[0_50px_100px_-40px_rgba(16,16,16,0.6)] sm:p-8"
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: glare }}
        />
        {/* Linhas de "rede" no fundo do cartão */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-[0.07]"
          viewBox="0 0 400 252"
        >
          <path d="M0 200 L120 120 L220 170 L320 60 L400 90" fill="none" stroke="white" />
          <path d="M0 80 L90 40 L180 100 L300 20" fill="none" stroke="white" />
        </svg>
        <div className="relative flex h-full flex-col" style={{ transform: "translateZ(40px)" }}>
          <div className="flex items-start justify-between">
            <div>
              <Logo tone="inverted" className="text-sm" />
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
                {m.card_network()}
              </p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-teal px-2.5 py-1 text-[10px] font-bold uppercase text-obsidian">
              <span className="size-1.5 rounded-full bg-obsidian" /> {m.card_active()}
            </span>
          </div>
          <div className="mt-auto flex items-end justify-between gap-4">
            <div>
              <p className="font-heading text-2xl font-bold sm:text-3xl">{m.card_name()}</p>
              <p className="text-sm text-white/60">{m.card_role()}</p>
              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
                {m.card_ref()}
              </p>
              <p className="font-mono text-lg tracking-wider sm:text-xl">PWW-ANG-000128</p>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-white/60">
                <BadgeCheck className="size-3.5 text-teal" /> {m.card_verified()} · {m.card_since()}
              </p>
            </div>
            <IllustrativeQr />
          </div>
        </div>
      </motion.div>
      <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {m.card_illustrative()}
      </p>
    </div>
  );
}

export function Identity() {
  const points = [m.identity_point_1(), m.identity_point_2(), m.identity_point_3()];
  return (
    <section className="overflow-hidden px-4 py-28 sm:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
            — {m.identity_label()}
          </p>
          <h2 className="mt-6 text-4xl leading-[1.05] font-bold sm:text-6xl">
            {m.identity_title()}
          </h2>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">{m.identity_body()}</p>
          <ul className="mt-8 flex flex-col gap-3">
            {points.map((point, i) => (
              <motion.li
                key={point}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.7, ease: EASE }}
                className="flex items-center gap-3"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-teal/15">
                  <Check className="size-3.5 text-teal-ink" />
                </span>
                {point}
              </motion.li>
            ))}
          </ul>
        </div>
        <TiltCard />
      </div>
    </section>
  );
}
