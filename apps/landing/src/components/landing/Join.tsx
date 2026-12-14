import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import LocaleSwitcher from "#/components/LocaleSwitcher";
import { APP_URL, gsap, MOTION_OK, useGSAP } from "#/lib/motion";
import { m } from "#/paraglide/messages";
import { Magnetic } from "./Magnetic";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

/** Chamada final + rodapé. O wordmark gigante "levanta-se" quando o rodapé entra no ecrã. */
export function Join() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-char]", {
          yPercent: 110,
          ease: "expo.out",
          duration: 1.4,
          stagger: 0.03,
          scrollTrigger: { trigger: "[data-footer-mark]", start: "top 90%" },
        });
        gsap.from("[data-join-in]", {
          y: 40,
          opacity: 0,
          stagger: 0.1,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="join" className="bg-ink px-4 pt-28 pb-8 text-ink-foreground sm:px-8">
      <div className="mx-auto max-w-7xl">
        <h2 data-join-in className="max-w-4xl text-5xl leading-[1] font-bold sm:text-7xl">
          {m.join_title()}
        </h2>
        <p data-join-in className="mt-6 max-w-xl text-lg text-white/65">
          {m.join_body()}
        </p>
        <div data-join-in className="mt-10">
          <Magnetic
            href={APP_URL}
            strength={0.4}
            className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-teal px-9 text-lg font-semibold text-obsidian"
          >
            {m.cta_join()}
            <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Magnetic>
        </div>

        <div data-footer-mark className="mt-28 border-t border-white/10 pt-10">
          <Wordmark className="font-heading text-[clamp(3rem,13.5vw,13rem)] leading-[0.85] font-extrabold tracking-[-0.055em]" />
        </div>

        <footer className="mt-10 flex flex-col gap-6 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="text-white">{m.brand_tagline()}</span> · © {new Date().getFullYear()}{" "}
            POR WHO? &amp; WHY? {m.footer_rights()}
          </p>
          <div className="flex items-center gap-4">
            <LocaleSwitcher inverted />
            <ThemeToggle inverted />
            <a href="#top" className="inline-flex items-center gap-1.5 hover:text-white">
              <ArrowUp className="size-3.5" /> {m.footer_back_top()}
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
