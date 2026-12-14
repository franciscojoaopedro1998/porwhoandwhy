import { ANGOLA_PROVINCES, CATEGORY_SLUGS, DISCOVERY_CATEGORIES, provinceSlug } from "@pww/shared";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { itemsFor } from "#/features/explore";
import { categoryLabel } from "#/lib/labels";
import { breadcrumbLd, itemListLd, seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

/** Hub de exploração: todas as categorias e províncias (ligação interna para as páginas programáticas). */
export const Route = createFileRoute("/_site/explore/")({
  head: () =>
    seo({
      title: m.explore_title(),
      description: m.explore_subtitle(),
      path: "/explore",
      jsonLd: [
        itemListLd(
          DISCOVERY_CATEGORIES.map((c) => ({
            name: categoryLabel(c),
            path: `/explore/${CATEGORY_SLUGS[c]}`,
          })),
        ),
        breadcrumbLd([
          { name: "POR WHO? & WHY?", path: "/" },
          { name: m.explore_title(), path: "/explore" },
        ]),
      ],
    }),
  component: ExploreHub,
});

function ExploreHub() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal-ink">
          {m.explore_kicker()}
        </p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{m.explore_title()}</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{m.explore_subtitle()}</p>
      </header>

      <section>
        <h2 className="mb-4 font-heading text-lg font-bold">{m.rail_categories()}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DISCOVERY_CATEGORIES.map((c, i) => {
            const n = itemsFor({ category: c }).length;
            return (
              <motion.li
                key={c}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  to="/explore/$category"
                  params={{ category: CATEGORY_SLUGS[c] }}
                  className="group flex items-center justify-between rounded-xl border bg-card p-4 transition-colors hover:border-teal"
                >
                  <span>
                    <span className="block font-medium">{categoryLabel(c)}</span>
                    <span className="text-xs text-muted-foreground">
                      {m.rail_posts({ count: String(n) })}
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-4 font-heading text-lg font-bold">{m.explore_regions()}</h2>
        <ul className="flex flex-wrap gap-2">
          {ANGOLA_PROVINCES.map((p) => {
            const n = itemsFor({ province: p }).length;
            return (
              <li key={p}>
                <Link
                  to="/regions/$region"
                  params={{ region: provinceSlug(p) }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors hover:border-teal ${n ? "bg-card" : "text-muted-foreground"}`}
                >
                  <MapPin className="size-3.5" /> {p}
                  {n > 0 && <span className="font-mono text-xs text-teal-ink">{n}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
