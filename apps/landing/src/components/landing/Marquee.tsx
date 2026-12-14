import { DISCOVERY_CATEGORIES, type DiscoveryCategory } from "@pww/shared";
import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "#/lib/motion";
import { m } from "#/paraglide/messages";

const label = (c: DiscoveryCategory) =>
  ({
    market_research: m.cat_market_research,
    business_opportunities: m.cat_business_opportunities,
    qualified_leads: m.cat_qualified_leads,
    suppliers_producers: m.cat_suppliers_producers,
    mapping_inventory: m.cat_mapping_inventory,
    resources_discovery: m.cat_resources_discovery,
    social_research: m.cat_social_research,
    field_intelligence: m.cat_field_intelligence,
    investment_opportunities: m.cat_investment_opportunities,
    problems_needs: m.cat_problems_needs,
    tourism_hospitality: m.cat_tourism_hospitality,
    innovation_technology: m.cat_innovation_technology,
  })[c]();

export { label as categoryLabel };

function Row({ items, reverse }: { items: readonly DiscoveryCategory[]; reverse?: boolean }) {
  const content = items.map((c) => (
    <span key={c} className="flex shrink-0 items-center gap-8 pr-8">
      <span>{label(c)}</span>
      <span className="text-teal">?</span>
    </span>
  ));
  return (
    <div className="flex overflow-hidden" data-skew>
      <div
        className={`marquee-track flex shrink-0 ${reverse ? "marquee-reverse" : ""}`}
        aria-hidden="true"
      >
        {content}
        {content}
      </div>
    </div>
  );
}

/** Categorias de descoberta em movimento contínuo; inclinam com a velocidade do scroll. */
export function Marquee() {
  const root = useRef<HTMLElement>(null);
  const half = Math.ceil(DISCOVERY_CATEGORIES.length / 2);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const proxy = { skew: 0 };
        const setSkew = gsap.quickSetter("[data-skew]", "skewX", "deg");
        const clamp = gsap.utils.clamp(-10, 10);
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const skew = clamp(self.getVelocity() / -280);
            if (Math.abs(skew) > Math.abs(proxy.skew)) {
              proxy.skew = skew;
              gsap.to(proxy, {
                skew: 0,
                duration: 0.9,
                ease: "power3",
                overwrite: true,
                onUpdate: () => setSkew(proxy.skew),
              });
            }
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label={m.categories_label()} className="border-y py-8">
      <p className="sr-only">{DISCOVERY_CATEGORIES.map((c) => label(c)).join(", ")}</p>
      <div className="flex flex-col gap-3 font-heading text-[clamp(2rem,6vw,5rem)] leading-none font-bold tracking-tight">
        <Row items={DISCOVERY_CATEGORIES.slice(0, half)} />
        <Row items={DISCOVERY_CATEGORIES.slice(half)} reverse />
      </div>
    </section>
  );
}
