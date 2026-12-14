import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "#/lib/motion";
import { m } from "#/paraglide/messages";

/** Glifos abstractos de cada movimento do ciclo (traço fino, um ponto teal). */
function Glyph({ step }: { step: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.5 } as const;
  return (
    <svg viewBox="0 0 120 120" className="size-24 text-foreground sm:size-28" aria-hidden="true">
      {step === 0 && (
        <>
          <circle cx="60" cy="60" r="44" {...common} strokeDasharray="3 6" />
          <circle cx="60" cy="60" r="24" {...common} />
          <circle cx="60" cy="60" r="6" className="fill-teal" />
        </>
      )}
      {step === 1 && (
        <>
          <rect x="26" y="18" width="68" height="84" rx="6" {...common} />
          <path d="M40 42h40M40 56h40M40 70h24" {...common} />
          <circle cx="82" cy="84" r="6" className="fill-teal" />
        </>
      )}
      {step === 2 && (
        <>
          <circle cx="28" cy="60" r="12" {...common} />
          <circle cx="92" cy="34" r="12" {...common} />
          <circle cx="92" cy="86" r="12" {...common} />
          <path d="M40 60L80 36M40 60L80 84" {...common} />
          <circle cx="28" cy="60" r="5" className="fill-teal" />
        </>
      )}
      {step === 3 && (
        <>
          <path d="M20 92L60 52L76 68L100 28" {...common} />
          <path d="M82 28h18v18" {...common} />
          <circle cx="60" cy="52" r="6" className="fill-teal" />
        </>
      )}
      {step === 4 && (
        <>
          <path d="M24 98V78M48 98V62M72 98V44M96 98V22" {...common} strokeWidth={10} />
          <circle cx="96" cy="14" r="6" className="fill-teal" />
        </>
      )}
    </svg>
  );
}

/** Ciclo de valor: secção fixa com scroll horizontal em ecrãs largos; vertical no telemóvel. */
export function ValueCycle() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  const steps = [
    { en: "Discover", t: m.step_discover_t(), d: m.step_discover_d() },
    { en: "Present", t: m.step_present_t(), d: m.step_present_d() },
    { en: "Connect", t: m.step_connect_t(), d: m.step_connect_d() },
    { en: "Deliver", t: m.step_deliver_t(), d: m.step_deliver_d() },
    { en: "Grow", t: m.step_grow_t(), d: m.step_grow_d() },
  ];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(min-width: 768px) and ${MOTION_OK}`, () => {
        const el = track.current;
        if (!el) return;
        const distance = () => el.scrollWidth - window.innerWidth;
        const scrollTrigger = {
          trigger: pin.current,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
        };
        const tween = gsap.to(el, { x: () => -distance(), ease: "none", scrollTrigger });
        gsap.fromTo(
          "[data-progress]",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { ...scrollTrigger, pin: false, scrub: true } },
        );
        // Cada painel entra com o seu glifo a rodar e o número a deslizar.
        for (const panel of gsap.utils.toArray<HTMLElement>("[data-panel]")) {
          gsap.from(panel.querySelectorAll("[data-panel-in]"), {
            y: 60,
            opacity: 0,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: tween,
              start: "left 85%",
              end: "left 40%",
              scrub: 1,
            },
          });
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="cycle" className="bg-background">
      <div className="mx-auto max-w-7xl px-4 pt-28 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          — {m.cycle_label()}
        </p>
        <h2 className="mt-6 max-w-3xl text-4xl leading-[1.05] font-bold sm:text-6xl">
          {m.cycle_title()}
        </h2>
      </div>

      <div ref={pin} className="relative md:h-screen md:overflow-hidden">
        <div
          ref={track}
          className="flex flex-col gap-6 px-4 py-16 sm:px-8 md:h-full md:flex-row md:items-center md:gap-0 md:py-0 md:pr-[20vw]"
        >
          {steps.map((step, i) => (
            <article
              key={step.en}
              data-panel
              className="flex shrink-0 flex-col justify-between rounded-xl border bg-background p-7 md:h-[68vh] md:w-[58vw] md:rounded-none md:border-y-0 md:border-r-0 md:border-l md:px-12 md:py-4 lg:w-[44vw]"
            >
              <div className="flex items-start justify-between" data-panel-in>
                <span className="font-mono text-sm text-teal-ink">0{i + 1} / 05</span>
                <Glyph step={i} />
              </div>
              <div>
                <p
                  data-panel-in
                  className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground"
                >
                  {step.en}
                </p>
                <h3
                  data-panel-in
                  className="mt-3 font-heading text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.95] font-extrabold tracking-tight"
                >
                  {step.t}
                </h3>
                <p data-panel-in className="mt-5 max-w-md text-lg text-muted-foreground">
                  {step.d}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="absolute inset-x-8 bottom-10 hidden h-px bg-border md:block">
          <div data-progress className="h-full origin-left bg-teal" />
        </div>
      </div>
    </section>
  );
}
