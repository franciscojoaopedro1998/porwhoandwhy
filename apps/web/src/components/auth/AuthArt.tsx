import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { Logo } from "#/components/app/primitives";
import { feedItems } from "#/features/feed-data";
import { formatCompact } from "#/lib/format";
import { statusLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

/** Rede de pontos em canvas: ligações finas, descobertas que acendem em teal. */
function NetworkCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let w = 0;
    let h = 0;
    type P = { x: number; y: number; vx: number; vy: number; lit: number };
    let points: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      points = Array.from({ length: Math.round((w * h) / 11000) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        lit: 0,
      }));
    };
    let last = 0;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      if (!reduce && t - last > 900 && points.length) {
        last = t;
        const p = points[Math.floor(Math.random() * points.length)];
        if (p) p.lit = 1;
      }
      for (const p of points) {
        if (!reduce) {
          p.x = (p.x + p.vx + w) % w;
          p.y = (p.y + p.vy + h) % h;
          p.lit = Math.max(0, p.lit - 0.006);
        }
      }
      for (let i = 0; i < points.length; i++) {
        const a = points[i] as P;
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j] as P;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > 110) continue;
          const glow = Math.max(a.lit, b.lit);
          ctx.strokeStyle =
            glow > 0.05
              ? `rgba(0,199,183,${(1 - d / 110) * glow})`
              : `rgba(255,255,255,${(1 - d / 110) * 0.08})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const p of points) {
        ctx.fillStyle =
          p.lit > 0.05 ? `rgba(0,199,183,${0.5 + p.lit / 2})` : "rgba(255,255,255,0.35)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.2 + p.lit * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [reduce]);

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}

function Floating({
  delay,
  className,
  children,
}: {
  delay: number;
  className: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -10, 0] }}
      transition={
        reduce
          ? { duration: 0.6 }
          : {
              opacity: { duration: 0.8, delay },
              y: { duration: 6, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut", delay },
            }
      }
      className={`absolute rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-white shadow-2xl backdrop-blur-md ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Painel de marca das páginas de autenticação (só em ecrãs largos). */
export function AuthArt() {
  const sample = feedItems[0];
  return (
    <div className="relative hidden overflow-hidden bg-ink text-ink-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
      <NetworkCanvas />
      <Logo className="relative text-base" />

      <div className="relative h-[340px]">
        {sample && (
          <Floating delay={0.2} className="top-0 left-0 w-72">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-teal">
              <ShieldCheck className="size-3.5" /> {statusLabel("verified")}
            </p>
            <p className="mt-2 text-sm leading-snug font-semibold">{sample.title}</p>
            <p className="mt-2 text-xs text-white/55">{sample.region}</p>
          </Floating>
        )}
        <Floating delay={1.2} className="top-36 right-0 w-56">
          <p className="inline-flex items-center gap-1.5 text-xs text-white/70">
            <Sparkles className="size-3.5 text-teal" />{" "}
            {m.post_interested({ count: formatCompact(128) })}
          </p>
          <div className="mt-3 flex -space-x-2">
            {["MK", "HS", "JM", "RT"].map((x) => (
              <span
                key={x}
                className="flex size-7 items-center justify-center rounded-full border-2 border-ink bg-white/15 text-[9px] font-semibold"
              >
                {x}
              </span>
            ))}
          </div>
        </Floating>
        <Floating delay={2} className="bottom-0 left-16 w-64">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
            {m.card_network()}
          </p>
          <p className="mt-2 font-mono text-lg tracking-wider">PWW-ANG-000128</p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-white/60">
            <BadgeCheck className="size-3.5 text-teal" /> {m.card_verified()}
          </p>
        </Floating>
      </div>

      <div className="relative">
        <h2 className="max-w-md font-heading text-4xl leading-tight font-bold">
          {m.auth_art_title()}
        </h2>
        <p className="mt-3 max-w-md text-white/60">{m.auth_art_body()}</p>
        <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">
          Global vision · Angola origin
        </p>
      </div>
    </div>
  );
}
