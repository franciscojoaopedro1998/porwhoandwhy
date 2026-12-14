import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "#/lib/motion";
import { m } from "#/paraglide/messages";

/** O manifesto acende palavra a palavra, ao ritmo do scroll. */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const words = m.manifesto_text().split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          "[data-word]",
          { opacity: 0.1 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: {
              trigger: "[data-words]",
              start: "top 78%",
              end: "bottom 45%",
              scrub: 1,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="manifesto" className="px-4 py-32 sm:px-8 sm:py-48">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          — {m.manifesto_label()}
        </p>
        <p
          data-words
          className="mt-8 font-heading text-[clamp(1.9rem,4.6vw,4.4rem)] leading-[1.08] font-bold tracking-tight"
        >
          {words.map((word, i) => (
            <span key={`${word}-${i}`} data-word className="inline-block pr-[0.28em]">
              {word}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
