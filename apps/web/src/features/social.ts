import { authors, type FeedItem } from "./feed-data";
import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Camada social do feed (modo demonstração, no browser). Interacções com SIGNIFICADO de descoberta — não "likes":
 * Interessa-me · Útil · Confirmo (corroborar: "também observei isto") · Quero comprar (sinal de procura).
 */
export type Reaction = "interest" | "useful" | "confirm" | "buy";
export const REACTIONS: Reaction[] = ["interest", "useful", "confirm", "buy"];

const myReactions = createLocalStore<Record<string, Reaction>>("pww-demo-reactions-v1", {});
export const useMyReactions = () => useLocalStore(myReactions);
export const setReaction = (itemId: string, reaction: Reaction | null) =>
  myReactions.set((prev) => {
    const next = { ...prev };
    if (reaction) next[itemId] = reaction;
    else delete next[itemId];
    return next;
  });

/** Contagens de base (demo) derivadas das estatísticas da publicação. */
export function reactionCounts(item: FeedItem, mine?: Reaction) {
  const base: Record<Reaction, number> = {
    interest: item.stats.interested,
    useful: Math.round(item.stats.saves * 1.3),
    confirm: item.proof ? item.evidence.length * 2 + 3 : 0,
    buy: item.kind === "mission" ? 0 : Math.round(item.stats.interested * 0.18),
  };
  if (mine) base[mine] += 1;
  const total = REACTIONS.reduce((sum, r) => sum + base[r], 0);
  const top = [...REACTIONS]
    .filter((r) => base[r] > 0)
    .sort((a, b) => base[b] - base[a])
    .slice(0, 3);
  return { counts: base, total, top };
}

/** Linha de contexto social (estilo LinkedIn): quem da tua rede reagiu, ou porque está em alta. */
const PEOPLE = [authors.rosa, authors.joel, authors.helena, authors.mateus, authors.ana];
export function socialContext(item: FeedItem, following: string[]) {
  const followed = PEOPLE.filter((p) => following.includes(p.id) && p.id !== item.author.id);
  const seed = item.id.length + item.stats.views;
  if (followed.length) {
    const person = followed[seed % followed.length];
    return person
      ? { kind: "network" as const, name: person.name, slug: person.slug, others: (seed % 4) + 1 }
      : null;
  }
  if (item.stats.interested > 150)
    return { kind: "trending" as const, region: item.province ?? item.region };
  return null;
}

/** Nomes para o resumo de reacções ("Rosa, Joel e 126 outros"). */
export const reactorsFor = (item: FeedItem) =>
  PEOPLE.filter((p) => p.id !== item.author.id).slice(item.id.length % 3, (item.id.length % 3) + 2);

// ── Colecções (estilo Pinterest) ────────────────────────────────────────────────────────────────
export type Collection = { id: string; name: string; itemIds: string[] };
const collections = createLocalStore<Collection[]>("pww-demo-collections-v1", [
  { id: "default", name: "", itemIds: [] },
]);
export const useCollections = () => useLocalStore(collections);
export const isSavedAnywhere = (all: Collection[], itemId: string) =>
  all.some((c) => c.itemIds.includes(itemId));
export const toggleInCollection = (collectionId: string, itemId: string) =>
  collections.set((prev) =>
    prev.map((c) =>
      c.id === collectionId
        ? {
            ...c,
            itemIds: c.itemIds.includes(itemId)
              ? c.itemIds.filter((x) => x !== itemId)
              : [itemId, ...c.itemIds],
          }
        : c,
    ),
  );
export const createCollection = (name: string, itemId?: string) => {
  const id = crypto.randomUUID();
  collections.set((prev) => [...prev, { id, name: name.trim(), itemIds: itemId ? [itemId] : [] }]);
  return id;
};
export const deleteCollection = (id: string) =>
  collections.set((prev) => prev.filter((c) => c.id !== id || c.id === "default"));

// ── Perguntas ao autor (estilo comentários, com regra anti-contacto) ────────────────────────────
export type Question = {
  id: string;
  itemId: string;
  author: { name: string; slug?: string; org?: boolean };
  text: string;
  at: string;
  answer?: { text: string; at: string };
  helpful: number;
};

const seedQuestions: Question[] = [
  {
    id: "q1",
    itemId: "f-117",
    author: { name: "Distribuidora de pescado (demo)", org: true },
    text: "O volume indicado é por semana em toda a época alta ou só nos picos de Julho?",
    at: "2026-12-10T09:20:00Z",
    answer: {
      text: "É a média semanal de Junho a Setembro. Os picos de Julho chegam a 5 t — está detalhado nos dados.",
      at: "2026-12-10T11:02:00Z",
    },
    helpful: 14,
  },
  {
    id: "q2",
    itemId: "f-117",
    author: { name: "Helena Sambo", slug: "helena-sambo" },
    text: "A associação tem licença de comercialização em dia?",
    at: "2026-12-10T15:40:00Z",
    helpful: 3,
  },
  {
    id: "q3",
    itemId: "f-r08",
    author: { name: "Construtora (demo)", org: true },
    text: "O relatório inclui preços de varão por diâmetro?",
    at: "2026-12-10T18:00:00Z",
    answer: {
      text: "Sim: 8, 10, 12 e 16 mm, por município e por semana.",
      at: "2026-12-10T18:45:00Z",
    },
    helpful: 9,
  },
  {
    id: "q4",
    itemId: "f-124",
    author: { name: "Empresa de energia (demo)", org: true },
    text: "Os directores aceitam visitas técnicas para orçamentar a reparação?",
    at: "2026-12-10T13:00:00Z",
    answer: {
      text: "Sete das nove escolas confirmaram que sim. A lista com quem aceitou está nos dados.",
      at: "2026-12-10T14:10:00Z",
    },
    helpful: 6,
  },
];

const questions = createLocalStore<Question[]>("pww-demo-questions-v1", []);
export const useQuestions = (itemId: string) => [
  ...useLocalStore(questions).filter((q) => q.itemId === itemId),
  ...seedQuestions.filter((q) => q.itemId === itemId),
];
export const questionCount = (itemId: string, created: Question[]) =>
  seedQuestions.filter((q) => q.itemId === itemId).length +
  created.filter((q) => q.itemId === itemId).length;
export const useCreatedQuestions = () => useLocalStore(questions);
export const askQuestion = (itemId: string, name: string, text: string) =>
  questions.set((prev) => [
    {
      id: crypto.randomUUID(),
      itemId,
      author: { name },
      text: text.trim(),
      at: new Date().toISOString(),
      helpful: 0,
    },
    ...prev,
  ]);

/**
 * Anti-fraude: perguntas públicas não podem levar contactos (telefone, e-mail, WhatsApp, redes).
 * Os contactos verificados fazem parte dos dados desbloqueados — negócios por fora expõem as duas partes.
 */
export const containsContact = (text: string) =>
  /(\+?244[\s.-]?)?\b9\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b/.test(text) ||
  /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text) ||
  /\b(whats\s?app|wa\.me|telegram|t\.me|instagram\.com|facebook\.com)\b/i.test(text);

// ── Reposts com comentário (estilo X) ───────────────────────────────────────────────────────────
export type Repost = { id: string; itemId: string; comment: string; at: string; by: string };
const reposts = createLocalStore<Repost[]>("pww-demo-reposts-v1", []);
export const useReposts = () => useLocalStore(reposts);
export const repost = (itemId: string, comment: string, by: string) =>
  reposts.set((prev) => [
    { id: crypto.randomUUID(), itemId, comment: comment.trim(), at: new Date().toISOString(), by },
    ...prev,
  ]);

// ── Vista do feed ───────────────────────────────────────────────────────────────────────────────
export type FeedView = "list" | "grid" | "compact";
const view = createLocalStore<FeedView>("pww-demo-feed-view-v1", "list");
export const useFeedView = () => useLocalStore(view);
export const setFeedView = (v: FeedView) => view.set(v);

/** Hashtags derivadas (categoria + província) — ligam às páginas programáticas e à pesquisa. */
export const hashtag = (text: string) =>
  `#${text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("")}`;
