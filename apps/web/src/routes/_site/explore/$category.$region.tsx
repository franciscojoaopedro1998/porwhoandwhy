import {
  ANGOLA_PROVINCES,
  CATEGORY_SLUGS,
  categoryFromSlug,
  DISCOVERY_CATEGORIES,
  provinceFromSlug,
  provinceSlug,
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

/** /explore/<categoria>/<província> — ex.: "Fornecedores e produtores em Benguela" (intenção local). */
export const Route = createFileRoute("/_site/explore/$category/$region")({
  loader: ({ params }) => {
    const category = categoryFromSlug(params.category);
    const province = provinceFromSlug(params.region);
    if (!category || !province) throw notFound();
    return { category, province };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { category, province } = loaderData;
    const items = itemsFor({ category, province });
    const label = categoryLabel(category);
    const path = `/explore/${CATEGORY_SLUGS[category]}/${provinceSlug(province)}`;
    const topic = `${label} · ${province}`;
    return seo({
      title: m.explore_pair_title({ category: label, region: province }),
      description: m.explore_pair_intro({
        category: label,
        region: province,
        count: String(items.length),
      }),
      path,
      noindex: items.length < MIN_ITEMS_TO_INDEX,
      jsonLd: [
        itemListLd(
          items
            .filter((i) => i.kind !== "mission")
            .map((i) => ({ name: i.title, path: `/d/${i.slug}` })),
        ),
        faqLd(programmaticFaq(topic)),
        breadcrumbLd([
          { name: "POR WHO? & WHY?", path: "/" },
          { name: label, path: `/explore/${CATEGORY_SLUGS[category]}` },
          { name: province, path },
        ]),
      ],
    });
  },
  component: PairPage,
});

function PairPage() {
  const { category, province } = Route.useLoaderData();
  const items = itemsFor({ category, province });
  const label = categoryLabel(category);
  const otherProvinces = ANGOLA_PROVINCES.filter(
    (p) => p !== province && itemsFor({ category, province: p }).length > 0,
  );
  const otherCategories = DISCOVERY_CATEGORIES.filter(
    (c) => c !== category && itemsFor({ category: c, province }).length > 0,
  );

  return (
    <ProgrammaticPage
      kicker={province}
      title={m.explore_pair_title({ category: label, region: province })}
      intro={m.explore_pair_intro({
        category: label,
        region: province,
        count: String(items.length),
      })}
      items={items}
      stats={statsFor(items)}
      crumbs={[
        { label, to: "/explore/$category", params: { category: CATEGORY_SLUGS[category] } },
        {
          label: province,
          to: "/explore/$category/$region",
          params: { category: CATEGORY_SLUGS[category], region: provinceSlug(province) },
        },
      ]}
      related={[
        {
          title: m.explore_same_in_regions({ category: label }),
          links: provinceLinks(
            otherProvinces,
            (p) => itemsFor({ category, province: p }).length,
            category,
          ),
        },
        {
          title: m.explore_more_in_region({ region: province }),
          links: categoryLinks(
            otherCategories,
            (c) => itemsFor({ category: c, province }).length,
            province,
          ),
        },
      ]}
      faq={programmaticFaq(`${label} · ${province}`)}
    />
  );
}
