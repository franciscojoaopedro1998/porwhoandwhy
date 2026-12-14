import { CATEGORY_SLUGS, type DiscoveryCategory, type Province, provinceSlug } from "@pww/shared";
import { Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronDown, Compass, FileText, Target, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { FeedPost } from "#/components/feed/FeedPost";
import { Button } from "#/components/ui/button";
import type { FeedItem } from "#/features/feed-data";
import { useSession } from "#/features/session";
import { formatDate } from "#/lib/format";
import { categoryLabel } from "#/lib/labels";
import { m } from "#/paraglide/messages";

const EASE = [0.22, 1, 0.36, 1] as const;

export type RelatedLink = {
  label: string;
  to: string;
  params: Record<string, string>;
  count: number;
};

export type Crumb = { label: string; to: string; params?: Record<string, string> };

/**
 * Modelo único das páginas programáticas (categoria, província, categoria × província):
 * H1 com a intenção de pesquisa, introdução gerada, números, publicações, ligações internas e FAQ.
 */
export function ProgrammaticPage({
  kicker,
  title,
  intro,
  items,
  stats,
  crumbs,
  related,
  faq,
}: {
  kicker: string;
  title: string;
  intro: string;
  items: FeedItem[];
  stats: {
    total: number;
    verified: number;
    reports: number;
    missions: number;
    explorers: number;
    updatedAt: string;
  };
  crumbs: Crumb[];
  related: {
    title: string;
    links: { label: string; to: string; params: Record<string, string>; count: number }[];
  }[];
  faq: { q: string; a: string }[];
}) {
  const session = useSession();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <nav
        aria-label="breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-foreground">
          POR WHO? &amp; WHY?
        </Link>
        {crumbs.map((c) => (
          <span key={c.to + JSON.stringify(c.params)} className="flex items-center gap-1.5">
            <span>/</span>
            <Link to={c.to} params={c.params} className="hover:text-foreground">
              {c.label}
            </Link>
          </span>
        ))}
      </nav>

      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">{kicker}</p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mt-3 text-4xl leading-tight font-bold sm:text-5xl"
        >
          {title}
        </motion.h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{intro}</p>
        {stats.updatedAt && (
          <p className="mt-3 text-xs text-muted-foreground">
            {m.explore_updated({ date: formatDate(stats.updatedAt) })}
          </p>
        )}
      </header>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: FileText, label: m.explore_stat_publications(), value: stats.total },
          { icon: BadgeCheck, label: m.stat_verified(), value: stats.verified },
          { icon: Target, label: m.tab_missions(), value: stats.missions },
          { icon: Users, label: m.explore_stat_explorers(), value: stats.explorers },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="size-3.5" /> {label}
            </dt>
            <dd className="mt-2 font-heading text-3xl font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="flex flex-col gap-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-8 text-center">
              <p className="font-heading text-lg font-bold">{m.explore_empty_title()}</p>
              <p className="mt-1 text-sm text-muted-foreground">{m.explore_empty_body()}</p>
              <Button asChild className="mt-5 rounded-full">
                <Link to={session ? "/discoveries/new" : "/signup"}>{m.nav_new_discovery()}</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => <FeedPost key={item.id} item={item} />)
          )}
        </section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-22 lg:self-start">
          {related.map((group) =>
            group.links.length ? (
              <section key={group.title} className="rounded-2xl border bg-card p-5">
                <h2 className="font-heading text-sm font-bold">{group.title}</h2>
                <ul className="mt-3 flex flex-col gap-1">
                  {group.links.map((l) => (
                    <li key={l.to + JSON.stringify(l.params)}>
                      <Link
                        to={l.to}
                        params={l.params}
                        className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-muted"
                      >
                        <span>{l.label}</span>
                        <span className="font-mono text-xs text-muted-foreground">{l.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null,
          )}
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 px-1 text-sm font-medium hover:underline"
          >
            <Compass className="size-4" /> {m.explore_all()}
          </Link>
        </aside>
      </div>

      <section className="rounded-2xl border bg-card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold">{m.explore_faq_title()}</h2>
        <ul className="mt-4 divide-y">
          {faq.map((item, i) => (
            <li key={item.q}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                aria-expanded={openFaq === i}
                className="flex w-full items-center justify-between gap-4 py-4 text-left font-medium"
              >
                {item.q}
                <ChevronDown
                  className={`size-4 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                />
              </button>
              <motion.div
                initial={false}
                animate={{ height: openFaq === i ? "auto" : 0, opacity: openFaq === i ? 1 : 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="overflow-hidden"
              >
                <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </motion.div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** FAQ gerada (mesmo texto no ecrã e no JSON-LD FAQPage). */
export const programmaticFaq = (topic: string) => [
  { q: m.faq_verify_q(), a: m.faq_verify_a() },
  { q: m.faq_access_q({ topic }), a: m.faq_access_a() },
  { q: m.faq_contribute_q({ topic }), a: m.faq_contribute_a() },
];

export const categoryLinks = (
  categories: DiscoveryCategory[],
  count: (c: DiscoveryCategory) => number,
  province?: Province,
): RelatedLink[] =>
  categories.map(
    (c): RelatedLink =>
      province
        ? {
            label: categoryLabel(c),
            to: "/explore/$category/$region",
            params: { category: CATEGORY_SLUGS[c], region: provinceSlug(province) },
            count: count(c),
          }
        : {
            label: categoryLabel(c),
            to: "/explore/$category",
            params: { category: CATEGORY_SLUGS[c] },
            count: count(c),
          },
  );

export const provinceLinks = (
  provinces: Province[],
  count: (p: Province) => number,
  category?: DiscoveryCategory,
): RelatedLink[] =>
  provinces.map(
    (p): RelatedLink =>
      category
        ? {
            label: p,
            to: "/explore/$category/$region",
            params: { category: CATEGORY_SLUGS[category], region: provinceSlug(p) },
            count: count(p),
          }
        : {
            label: p,
            to: "/regions/$region",
            params: { region: provinceSlug(p) },
            count: count(p),
          },
  );
