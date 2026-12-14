import {
  ANGOLA_PROVINCES,
  CATEGORY_SLUGS,
  DISCOVERY_CATEGORIES,
  type DiscoveryCategory,
  type Province,
} from "@pww/shared";
import { type FeedItem, feedItems } from "./feed-data";

/**
 * SEO programático: páginas geradas a partir dos dados (categoria, província, categoria × província).
 * Regra anti "thin content": só se indexa (e só entra no sitemap) uma página com pelo menos MIN_ITEMS
 * publicações públicas; abaixo disso a página existe, mas com `noindex`.
 */
export const MIN_ITEMS_TO_INDEX = 1;

export const itemsFor = (filter: {
  category?: DiscoveryCategory;
  province?: Province;
}): FeedItem[] =>
  feedItems.filter(
    (i) =>
      (!filter.category || i.category === filter.category) &&
      (!filter.province || i.province === filter.province),
  );

export const statsFor = (items: FeedItem[]) => ({
  total: items.length,
  verified: items.filter((i) => i.proof).length,
  reports: items.filter((i) => i.kind === "report").length,
  missions: items.filter((i) => i.kind === "mission").length,
  explorers: new Set(items.map((i) => i.author.slug)).size,
  updatedAt: items.reduce((latest, i) => (i.createdAt > latest ? i.createdAt : latest), ""),
});

/** Todas as combinações com conteúdo (para o sitemap e para as ligações internas). */
export function indexableCombos() {
  const categories = DISCOVERY_CATEGORIES.filter(
    (c) => itemsFor({ category: c }).length >= MIN_ITEMS_TO_INDEX,
  );
  const provinces = ANGOLA_PROVINCES.filter(
    (p) => itemsFor({ province: p }).length >= MIN_ITEMS_TO_INDEX,
  );
  const pairs = categories.flatMap((c) =>
    provinces
      .filter((p) => itemsFor({ category: c, province: p }).length >= MIN_ITEMS_TO_INDEX)
      .map((p) => [c, p] as const),
  );
  return { categories, provinces, pairs };
}

export const categoryPath = (c: DiscoveryCategory) => `/explore/${CATEGORY_SLUGS[c]}`;
