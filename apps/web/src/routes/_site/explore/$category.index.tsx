import {
  ANGOLA_PROVINCES,
  CATEGORY_SLUGS,
  categoryFromSlug,
  DISCOVERY_CATEGORIES,
} from "@pww/shared";
import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  categoryLinks,
  ProgrammaticPage,
  programmaticFaq,
  provinceLinks,
} from "#/components/seo/ProgrammaticPage";
import { itemsFor, MIN_ITEMS_TO_INDEX, statsFor } from "#/features/explore";
import { categoryLabel } from "#/lib/labels";
import { breadcrumbLd, faqLd, itemListLd, seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

/** /explore/<categoria> — ex.: "Fornecedores e produtores em Angola". */
export const Route = createFileRoute("/_site/explore/$category/")({
  loader: ({ params }) => {
    const category = categoryFromSlug(params.category);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { category } = loaderData;
    const items = itemsFor({ category });
    const label = categoryLabel(category);
    const path = `/explore/${CATEGORY_SLUGS[category]}`;
    return seo({
      title: m.explore_category_title({ category: label }),
      description: m.explore_category_intro({
        category: label,
        count: String(items.length),
        explorers: String(statsFor(items).explorers),
      }),
      path,
      noindex: items.length < MIN_ITEMS_TO_INDEX,
      jsonLd: [
        itemListLd(
          items
            .filter((i) => i.kind !== "mission")
            .map((i) => ({ name: i.title, path: `/d/${i.slug}` })),
        ),
        faqLd(programmaticFaq(label)),
        breadcrumbLd([
          { name: "POR WHO? & WHY?", path: "/" },
          { name: m.explore_title(), path: "/explore" },
          { name: label, path },
        ]),
      ],
    });
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { category } = Route.useLoaderData();
  const items = itemsFor({ category });
  const stats = statsFor(items);
  const label = categoryLabel(category);
  const provinces = ANGOLA_PROVINCES.filter((p) => itemsFor({ category, province: p }).length > 0);
  const otherCategories = DISCOVERY_CATEGORIES.filter(
    (c) => c !== category && itemsFor({ category: c }).length > 0,
  );

  return (
    <ProgrammaticPage
      kicker={m.explore_kicker()}
      title={m.explore_category_title({ category: label })}
      intro={m.explore_category_intro({
        category: label,
        count: String(stats.total),
        explorers: String(stats.explorers),
      })}
      items={items}
      stats={stats}
      crumbs={[
        { label: m.explore_title(), to: "/explore" },
        { label, to: "/explore/$category", params: { category: CATEGORY_SLUGS[category] } },
      ]}
      related={[
        {
          title: m.explore_by_region({ category: label }),
          links: provinceLinks(
            provinces,
            (p) => itemsFor({ category, province: p }).length,
            category,
          ),
        },
        {
          title: m.explore_other_categories(),
          links: categoryLinks(otherCategories, (c) => itemsFor({ category: c }).length),
        },
      ]}
      faq={programmaticFaq(label)}
    />
  );
}
