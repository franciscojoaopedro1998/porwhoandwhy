import { DISCOVERY_CATEGORIES, type DiscoveryCategory, type Province } from "@pww/shared";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Binoculars,
  Briefcase,
  Camera,
  ChartColumn,
  Check,
  ClipboardList,
  Compass,
  Contact,
  Cpu,
  Gem,
  Landmark,
  Languages,
  LifeBuoy,
  Map as MapIcon,
  Mic,
  Sprout,
  TreePalm,
  TrendingUp,
  Users,
  Wheat,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentType, useEffect, useState } from "react";
import { ALL_TILES_PROVINCES, ProvinceMap } from "#/components/account/ProvinceMap";
import { IdentityCard } from "#/components/app/IdentityCard";
import { Logo } from "#/components/app/primitives";
import { Button } from "#/components/ui/button";
import {
  type ExperienceLevel,
  SKILLS,
  type Skill,
  saveExperience,
  saveInterests,
} from "#/features/account";
import { itemsFor } from "#/features/explore";
import { useMe } from "#/features/queries";
import { readSession, safeRedirect, useSession } from "#/features/session";
import { categoryLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

/**
 * Boas-vindas em 4 passos, em ecrã inteiro: interesses → experiência → onde explorar → pronto.
 * Tudo opcional e saltável; completa-se depois nas Definições.
 */
export const Route = createFileRoute("/welcome")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: Welcome,
});

const EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORY_ICON: Record<DiscoveryCategory, ComponentType<{ className?: string }>> = {
  market_research: ChartColumn,
  business_opportunities: Briefcase,
  qualified_leads: Contact,
  suppliers_producers: Wheat,
  mapping_inventory: MapIcon,
  resources_discovery: Gem,
  social_research: Users,
  field_intelligence: Binoculars,
  investment_opportunities: TrendingUp,
  problems_needs: LifeBuoy,
  tourism_hospitality: TreePalm,
  innovation_technology: Cpu,
};

const SKILL_ICON: Record<Skill, ComponentType<{ className?: string }>> = {
  interviews: Mic,
  photography: Camera,
  surveys: ClipboardList,
  mapping: MapIcon,
  data: ChartColumn,
  local_languages: Languages,
  negotiation: Briefcase,
  events: Landmark,
};

const SKILL_LABEL: Record<Skill, () => string> = {
  interviews: m.skill_interviews,
  photography: m.skill_photography,
  surveys: m.skill_surveys,
  mapping: m.skill_mapping,
  data: m.skill_data,
  local_languages: m.skill_local_languages,
  negotiation: m.skill_negotiation,
  events: m.skill_events,
};

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

function Welcome() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const session = useSession();
  const { data: me } = useMe();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [categories, setCategories] = useState<DiscoveryCategory[]>([]);
  const [level, setLevel] = useState<ExperienceLevel | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);

  // Sem sessão não há boas-vindas.
  useEffect(() => {
    if (!readSession()) void navigate({ to: "/signup", replace: true });
  }, [navigate]);

  const firstName = session?.user.name.split(" ")[0] ?? "";
  const steps = [
    m.welcome_step_interests(),
    m.welcome_step_experience(),
    m.welcome_step_places(),
    m.welcome_step_ready(),
  ];
  const last = steps.length - 1;

  const go = (next: number) => {
    if (next === last) {
      saveInterests({ categories, provinces });
      saveExperience({ level, skills });
    }
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };
  const finish = (to?: string) => {
    saveInterests({ categories, provinces });
    saveExperience({ level, skills });
    void navigate({ href: to ?? safeRedirect(redirect, "/") });
  };

  const canContinue =
    step === 0
      ? categories.length > 0
      : step === 1
        ? level !== null
        : step === 2
          ? provinces.length > 0
          : true;

  const levels: {
    value: ExperienceLevel;
    icon: ComponentType<{ className?: string }>;
    title: string;
    body: string;
  }[] = [
    { value: "starter", icon: Sprout, title: m.level_starter(), body: m.level_starter_d() },
    { value: "some", icon: Compass, title: m.level_some(), body: m.level_some_d() },
    {
      value: "professional",
      icon: Award,
      title: m.level_professional(),
      body: m.level_professional_d(),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Topo: marca, progresso, saltar */}
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4 sm:px-6">
          <Logo className="hidden text-sm sm:block" />
          <ol className="grid flex-1 grid-cols-4 gap-1.5" aria-label={m.welcome_progress()}>
            {steps.map((label, i) => (
              <li key={label} className="flex flex-col gap-1.5">
                <span className="h-1 overflow-hidden rounded-full bg-muted">
                  <motion.span
                    className="block h-full bg-teal"
                    initial={false}
                    animate={{ width: i <= step ? "100%" : "0%" }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                </span>
                <span
                  className={`hidden text-[11px] sm:block ${i === step ? "font-medium text-foreground" : "text-muted-foreground"}`}
                >
                  {label}
                </span>
              </li>
            ))}
          </ol>
          {step < last && (
            <button
              type="button"
              onClick={() => finish()}
              className="shrink-0 text-sm text-muted-foreground hover:text-foreground"
            >
              {m.interests_skip()}
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.section
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -60 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="flex flex-1 flex-col"
          >
            {/* 1 — O que queres descobrir? */}
            {step === 0 && (
              <>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
                  {m.welcome_hello({ name: firstName })}
                </p>
                <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
                  {m.welcome_interests_title()}
                </h1>
                <p className="mt-3 max-w-xl text-muted-foreground">{m.welcome_interests_body()}</p>
                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {DISCOVERY_CATEGORIES.map((c, i) => {
                    const Icon = CATEGORY_ICON[c];
                    const active = categories.includes(c);
                    const n = itemsFor({ category: c }).length;
                    return (
                      <motion.button
                        key={c}
                        type="button"
                        onClick={() => setCategories((prev) => toggle(prev, c))}
                        aria-pressed={active}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03, duration: 0.4, ease: EASE }}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.97 }}
                        className={`relative flex min-h-32 flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                          active
                            ? "border-transparent bg-ink text-ink-foreground"
                            : "bg-card hover:border-foreground/30"
                        }`}
                      >
                        <span
                          className={`flex size-10 items-center justify-center rounded-xl ${active ? "bg-teal text-obsidian" : "bg-muted"}`}
                        >
                          <Icon className="size-5" />
                        </span>
                        <span>
                          <span className="block text-sm leading-snug font-semibold">
                            {categoryLabel(c)}
                          </span>
                          {n > 0 && (
                            <span
                              className={`text-[11px] ${active ? "text-white/60" : "text-muted-foreground"}`}
                            >
                              {m.rail_posts({ count: String(n) })}
                            </span>
                          )}
                        </span>
                        <AnimatePresence>
                          {active && (
                            <motion.span
                              initial={{ scale: 0, rotate: -90 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={{ scale: 0 }}
                              className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-teal text-obsidian"
                            >
                              <Check className="size-3.5" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </div>
              </>
            )}

            {/* 2 — Experiência */}
            {step === 1 && (
              <>
                <h1 className="text-4xl font-bold sm:text-5xl">{m.welcome_experience_title()}</h1>
                <p className="mt-3 max-w-xl text-muted-foreground">{m.welcome_experience_body()}</p>
                <div className="mt-8 grid gap-3 md:grid-cols-3">
                  {levels.map(({ value, icon: Icon, title, body }, i) => {
                    const active = level === value;
                    return (
                      <motion.button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setLevel(value)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08, duration: 0.45, ease: EASE }}
                        whileHover={{ y: -4 }}
                        className={`flex flex-col rounded-2xl border p-5 text-left transition-colors ${
                          active
                            ? "border-teal bg-teal/[0.08] ring-1 ring-teal"
                            : "bg-card hover:border-foreground/30"
                        }`}
                      >
                        <span
                          className={`flex size-11 items-center justify-center rounded-xl ${active ? "bg-teal text-obsidian" : "bg-muted"}`}
                        >
                          <Icon className="size-5" />
                        </span>
                        <span className="mt-5 font-heading text-lg font-bold">{title}</span>
                        <span className="mt-1 text-sm text-muted-foreground">{body}</span>
                      </motion.button>
                    );
                  })}
                </div>
                <h2 className="mt-10 font-heading text-lg font-bold">{m.welcome_skills_title()}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {SKILLS.map((s, i) => {
                    const Icon = SKILL_ICON[s];
                    const active = skills.includes(s);
                    return (
                      <motion.button
                        key={s}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSkills((prev) => toggle(prev, s))}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + i * 0.03 }}
                        whileTap={{ scale: 0.94 }}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors ${
                          active
                            ? "border-foreground bg-foreground text-background"
                            : "bg-card hover:border-foreground/30"
                        }`}
                      >
                        <Icon className="size-4" /> {SKILL_LABEL[s]()}
                      </motion.button>
                    );
                  })}
                </div>
              </>
            )}

            {/* 3 — Onde vais explorar? (mapa) */}
            {step === 2 && (
              <div className="grid flex-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
                <div>
                  <h1 className="text-4xl font-bold sm:text-5xl">{m.welcome_places_title()}</h1>
                  <p className="mt-3 max-w-xl text-muted-foreground">{m.welcome_places_body()}</p>
                  <div className="mt-8 max-w-md">
                    <ProvinceMap
                      selected={provinces}
                      onToggle={(p) => setProvinces((prev) => toggle(prev, p))}
                    />
                    <p className="mt-3 text-[11px] text-muted-foreground">{m.welcome_map_note()}</p>
                  </div>
                </div>
                <aside className="rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
                  <div className="flex items-center justify-between">
                    <p className="font-heading font-bold">
                      {m.welcome_places_selected({ count: String(provinces.length) })}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setProvinces(
                          provinces.length === ALL_TILES_PROVINCES.length
                            ? []
                            : [...ALL_TILES_PROVINCES],
                        )
                      }
                      className="text-xs font-medium text-teal-ink hover:underline"
                    >
                      {provinces.length === ALL_TILES_PROVINCES.length
                        ? m.welcome_places_none()
                        : m.welcome_places_all()}
                    </button>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    <AnimatePresence initial={false}>
                      {provinces.map((p) => (
                        <motion.li
                          key={p}
                          layout
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="rounded-full bg-teal/15 px-2.5 py-1 text-xs font-medium text-teal-ink"
                        >
                          {p}
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  {provinces.length === 0 && (
                    <p className="mt-2 text-sm text-muted-foreground">{m.welcome_places_hint()}</p>
                  )}
                </aside>
              </div>
            )}

            {/* 4 — Pronto */}
            {step === last && (
              <div className="grid flex-1 items-center gap-10 lg:grid-cols-2">
                <div>
                  <motion.span
                    initial={{ scale: 0, rotate: -120 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 220, damping: 14 }}
                    className="flex size-16 items-center justify-center rounded-2xl bg-teal text-obsidian"
                  >
                    <Check className="size-8" />
                  </motion.span>
                  <h1 className="mt-6 text-4xl font-bold sm:text-5xl">
                    {m.welcome_ready_title({ name: firstName })}
                  </h1>
                  <p className="mt-3 max-w-md text-muted-foreground">{m.welcome_ready_body()}</p>
                  <ul className="mt-6 flex flex-wrap gap-1.5">
                    {[...categories.map((c) => categoryLabel(c)), ...provinces]
                      .slice(0, 8)
                      .map((x) => (
                        <li key={x} className="rounded-full border px-3 py-1 text-xs">
                          {x}
                        </li>
                      ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button className="h-12 rounded-full px-7 text-base" onClick={() => finish()}>
                      {m.welcome_go_feed()} <ArrowRight />
                    </Button>
                    <Button asChild variant="outline" className="h-12 rounded-full px-6">
                      <Link to="/settings" onClick={() => finish("/settings")}>
                        {m.welcome_complete_profile()}
                      </Link>
                    </Button>
                  </div>
                </div>
                {me && (
                  <motion.div
                    initial={{ opacity: 0, y: 40, rotate: 6 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ delay: 0.25, duration: 0.9, ease: EASE }}
                  >
                    <IdentityCard member={me} />
                  </motion.div>
                )}
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      {/* Navegação fixa em baixo */}
      {step < last && (
        <footer className="sticky bottom-0 border-t bg-background/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Button
              variant="ghost"
              className="rounded-full"
              onClick={() => go(step - 1)}
              disabled={step === 0}
            >
              <ArrowLeft /> {m.back()}
            </Button>
            <Button
              className="h-11 min-w-40 rounded-full"
              onClick={() => go(step + 1)}
              disabled={!canContinue}
            >
              {m.continue()} <ArrowRight />
            </Button>
          </div>
        </footer>
      )}
    </div>
  );
}
