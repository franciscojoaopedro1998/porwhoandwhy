import {
  ANGOLA_PROVINCES,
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
import { breadcrumbLd, faqLd, itemListLd, seo } from "#/lib/seo";
import { m } from "#/paraglide/messages";

/** /regions/<província> — tudo o que a rede descobriu numa província. */
export const Route = createFileRoute("/_site/regions/$region")({
  loader: ({ params }) => {
    const province = provinceFromSlug(params.region);
    if (!province) throw notFound();
    return { province };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { province } = loaderData;
    const items = itemsFor({ province });
    const path = `/regions/${provinceSlug(province)}`;
    return seo({
      title: m.explore_region_title({ region: province }),
      description: m.explore_region_intro({ region: province, count: String(items.length) }),
      path,
      noindex: items.length < MIN_ITEMS_TO_INDEX,
      jsonLd: [
        itemListLd(
          items
            .filter((i) => i.kind !== "mission")
            .map((i) => ({ name: i.title, path: `/d/${i.slug}` })),
        ),
        faqLd(programmaticFaq(province)),
        breadcrumbLd([
          { name: "POR WHO? & WHY?", path: "/" },
          { name: m.explore_regions(), path: "/explore" },
          { name: province, path },
        ]),
      ],
    });
  },
  component: RegionPage,
});

function RegionPage() {
  const { province } = Route.useLoaderData();
  const items = itemsFor({ province });
  const categories = DISCOVERY_CATEGORIES.filter(
    (c) => itemsFor({ category: c, province }).length > 0,
  );
  const others = ANGOLA_PROVINCES.filter(
    (p) => p !== province && itemsFor({ province: p }).length > 0,
  );
  return (
    <ProgrammaticPage
      kicker={m.explore_regions()}
      title={m.explore_region_title({ region: province })}
      intro={m.explore_region_intro({ region: province, count: String(items.length) })}
      items={items}
      stats={statsFor(items)}
      crumbs={[
        { label: m.explore_title(), to: "/explore" },
        { label: province, to: "/regions/$region", params: { region: provinceSlug(province) } },
      ]}
      related={[
        {
          title: m.explore_more_in_region({ region: province }),
          links: categoryLinks(
            categories,
            (c) => itemsFor({ category: c, province }).length,
            province,
          ),
        },
        {
          title: m.explore_regions(),
          links: provinceLinks(others, (p) => itemsFor({ province: p }).length),
        },
      ]}
      faq={programmaticFaq(province)}
    />
  );
}
