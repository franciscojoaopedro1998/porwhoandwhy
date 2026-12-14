import { createFileRoute } from "@tanstack/react-router";
import { AISection } from "#/components/landing/AISection";
import { Hero } from "#/components/landing/Hero";
import { Identity } from "#/components/landing/Identity";
import { Join } from "#/components/landing/Join";
import { Manifesto } from "#/components/landing/Manifesto";
import { Marquee } from "#/components/landing/Marquee";
import { Nav } from "#/components/landing/Nav";
import { Network } from "#/components/landing/Network";
import { Origin } from "#/components/landing/Origin";
import { Partners } from "#/components/landing/Partners";
import { Paths } from "#/components/landing/Paths";
import { Problem } from "#/components/landing/Problem";
import { QuickCapture } from "#/components/landing/QuickCapture";
import { SmoothScroll } from "#/components/landing/SmoothScroll";
import { ValueCycle } from "#/components/landing/ValueCycle";
import { m } from "#/paraglide/messages";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {m.skip_to_content()}
      </a>
      <SmoothScroll />
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <Manifesto />
        <Problem />
        <ValueCycle />
        <QuickCapture />
        <Paths />
        <Network />
        <Identity />
        <AISection />
        <Origin />
        <Partners />
        <Join />
      </main>
    </>
  );
}
