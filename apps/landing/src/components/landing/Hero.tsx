import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { APP_URL, gsap, MOTION_OK, useGSAP } from "#/lib/motion";
import { m } from "#/paraglide/messages";
import { DiscoveryField } from "./DiscoveryField";
import { Magnetic } from "./Magnetic";
import { Wordmark } from "./Wordmark";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-char]", { yPercent: 115, rotate: 8, duration: 1.5, stagger: 0.04 })
          .from(
            "[data-qmark]",
            { rotate: -200, scale: 0.4, duration: 1.6, ease: "back.out(1.8)", stagger: 0.12 },
            "-=1.25",
          )
          .from("[data-fade]", { y: 28, opacity: 0, duration: 1.1, stagger: 0.08 }, "-=1.2")
          .from("[data-rule]", { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, "-=1.3");

        // Ao descer, o wordmark recua e dissolve-se na rede.
        gsap.to("[data-wordmark]", {
          yPercent: -22,
          scale: 0.92,
          opacity: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 pt-24 pb-8 sm:px-8"
    >
      <DiscoveryField />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col">
        <div
          data-fade
          className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          <span className="flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-teal" />
            </span>
            {m.hero_kicker()}
          </span>
          <span className="hidden sm:inline">8.8390° S · 13.2894° E</span>
        </div>

        <div data-rule className="mt-4 h-px w-full origin-left bg-border" />

        <div data-wordmark className="mt-10 origin-left will-change-transform">
          <Wordmark className="font-heading text-[clamp(3.6rem,15.5vw,15rem)] leading-[0.86] font-extrabold tracking-[-0.055em]" />
        </div>

        <div className="mt-auto grid gap-10 pt-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h1 data-fade className="max-w-2xl text-3xl leading-[1.1] font-bold sm:text-5xl">
              {m.hero_title()}
            </h1>
            <p data-fade className="mt-5 max-w-xl text-lg text-muted-foreground">
              {m.hero_subtitle()}
            </p>
            <div data-fade className="mt-8 flex flex-wrap gap-3">
              <Magnetic
                href={APP_URL}
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-7 font-medium text-primary-foreground"
              >
                {m.cta_join()}
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Magnetic>
              <Magnetic
                href="#cycle"
                className="inline-flex min-h-12 items-center rounded-full border border-foreground/15 bg-background/60 px-7 font-medium backdrop-blur"
              >
                {m.cta_explore()}
              </Magnetic>
            </div>
          </div>

          <dl className="grid gap-5 text-sm sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <div data-fade className="border-l-2 border-teal pl-4">
              <dt className="font-heading font-bold">POR WHO?</dt>
              <dd className="mt-1 text-muted-foreground">{m.hero_who()}</dd>
            </div>
            <div data-fade className="border-l-2 border-foreground pl-4">
              <dt className="font-heading font-bold">WHY?</dt>
              <dd className="mt-1 text-muted-foreground">{m.hero_why()}</dd>
            </div>
          </dl>
        </div>

        <a
          data-fade
          href="#manifesto"
          className="mt-10 inline-flex items-center gap-2 self-start font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
        >
          <ArrowDown className="size-3.5 animate-bounce motion-reduce:animate-none" />
          {m.hero_scroll()}
        </a>
      </div>
    </section>
  );
}
