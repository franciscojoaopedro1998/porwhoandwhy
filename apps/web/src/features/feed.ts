import type { DiscoveryCategory, Province } from "@pww/shared";
import { queryOptions, useInfiniteQuery } from "@tanstack/react-query";
import { allFeedItems, type FeedItem, feedItems } from "./feed-data";

export type FeedTab = "for_you" | "recent" | "verified" | "reports" | "missions";
export type FeedFilters = {
  tab: FeedTab;
  category: DiscoveryCategory | null;
  q: string;
  /** Interesses do utilizador: dão prioridade no "Para ti" (não escondem o resto). */
  interests?: { categories: DiscoveryCategory[]; provinces: Province[] };
};

const PAGE_SIZE = 4;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** "Para ti": destaques, interesses do utilizador, interesse da rede ponderado pela recência. */
const score = (item: FeedItem, interests?: FeedFilters["interests"]) => {
  const ageDays = (Date.now() - new Date(item.createdAt).getTime()) / 86_400_000;
  const matchesCategory = interests?.categories.includes(item.category) ? 400 : 0;
  const matchesProvince = item.province && interests?.provinces.includes(item.province) ? 250 : 0;
  return (
    (item.featured ? 1000 : 0) +
    matchesCategory +
    matchesProvince +
    item.stats.interested / (1 + Math.max(0, ageDays) / 3)
  );
};

export const matchesQuery = (item: FeedItem, q: string) => {
  const words = normalize(q).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = normalize(
    [item.title, item.teaser, item.region, item.author.name, item.ref].join(" "),
  );
  return words.every((w) => haystack.includes(w));
};

function select(filters: FeedFilters) {
  const items = feedItems.filter((item) => {
    if (filters.category && item.category !== filters.category) return false;
    if (filters.tab === "verified" && !(item.kind === "discovery" && item.proof)) return false;
    if (filters.tab === "reports" && item.kind !== "report") return false;
    if (filters.tab === "missions" && item.kind !== "mission") return false;
    return matchesQuery(item, filters.q);
  });
  return filters.tab === "for_you"
    ? items.sort((a, b) => score(b, filters.interests) - score(a, filters.interests))
    : items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Feed paginado (scroll infinito). Em produção: GET /api/v1/feed?cursor=… */
export function useFeed(filters: FeedFilters) {
  return useInfiniteQuery({
    queryKey: ["feed", filters],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      await wait(pageParam === 0 ? 250 : 650);
      const all = select(filters);
      const items = all.slice(pageParam, pageParam + PAGE_SIZE);
      return { items, next: pageParam + PAGE_SIZE < all.length ? pageParam + PAGE_SIZE : null };
    },
    getNextPageParam: (last) => last.next,
  });
}

/**
 * Uma publicação pelo slug (URL pública) ou pelo id (links antigos → o loader redirecciona para o slug).
 * Usado no loader da rota para o conteúdo e o SEO saírem já no HTML do servidor.
 */
export const feedItemQuery = (slugOrId: string) =>
  queryOptions({
    queryKey: ["feed-item", slugOrId],
    queryFn: async () => {
      await wait(120);
      return allFeedItems().find((item) => item.slug === slugOrId || item.id === slugOrId) ?? null;
    },
  });

export const relatedTo = (item: FeedItem) =>
  feedItems
    .filter(
      (x) =>
        x.id !== item.id &&
        x.kind !== "mission" &&
        (x.category === item.category || x.region === item.region),
    )
    .slice(0, 3);
