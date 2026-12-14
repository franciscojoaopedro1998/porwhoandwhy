import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { EASE, prefersReducedMotion } from "#/lib/motion";
import { m } from "#/paraglide/messages";

const MERIDIANS = 7;
const RADIUS = 160;

/**
 * Globo em arame: meridianos cuja largura varia com a rotação (ilusão 3D sem WebGL) e Angola marcada em teal.
 */
function Globe() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const ellipses = Array.from(svg.querySelectorAll<SVGEllipseElement>("[data-meridian]"));
    let frame = 0;
    let phase = 0;
    const render = () => {
      ellipses.forEach((el, i) => {
        const angle = phase + (i * Math.PI) / MERIDIANS;
        el.setAttribute("rx", String(Math.abs(Math.cos(angle)) * RADIUS));
      });
    };
    render();
    if (prefersReducedMotion()) return;
    const loop = () => {
      phase += 0.003;
      render();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg ref={ref} viewBox="-200 -200 400 400" className="w-full max-w-[440px]" aria-hidden="true">
      <circle r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.25" />
      {Array.from({ length: MERIDIANS }, (_, i) => (
        <ellipse
          key={`m-${i}`}
          data-meridian
          rx={RADIUS}
          ry={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
        />
      ))}
      {[-110, -55, 0, 55, 110].map((y) => (
        <ellipse
          key={`p-${y}`}
          cy={y}
          rx={Math.sqrt(RADIUS ** 2 - y ** 2)}
          ry={Math.sqrt(RADIUS ** 2 - y ** 2) * 0.18}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
        />
      ))}
      {/* Angola (aprox. no hemisfério sul, à esquerda do centro) */}
      <g transform="translate(18 38)">
        <circle r="18" className="fill-teal/20">
          <animate attributeName="r" values="6;26;6" dur="2.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0;0.8" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <circle r="5" className="fill-teal" />
        <text x="12" y="-10" className="fill-current font-mono text-[10px]">
          LUANDA · ANG
        </text>
      </g>
    </svg>
  );
}

export function Origin() {
  const values = [
    m.value_1(),
    m.value_2(),
    m.value_3(),
    m.value_4(),
    m.value_5(),
    m.value_6(),
    m.value_7(),
  ];
  return (
    <section className="overflow-hidden px-4 py-28 sm:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
            — {m.origin_label()}
          </p>
          <h2 className="mt-6 text-4xl leading-[1.05] font-bold sm:text-6xl">{m.origin_title()}</h2>
          <p className="mt-6 max-w-lg text-lg text-muted-foreground">{m.origin_body()}</p>

          <p className="mt-12 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {m.values_label()}
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {values.map((value, i) => (
              <motion.li
                key={value}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }}
                className="font-heading text-2xl font-bold tracking-tight"
              >
                <span className="mr-1 font-mono text-xs text-teal-ink">{i + 1}</span>
                {value}
              </motion.li>
            ))}
          </ul>
        </div>
        <div className="flex justify-center text-foreground">
          <Globe />
        </div>
      </div>
    </section>
  );
}
