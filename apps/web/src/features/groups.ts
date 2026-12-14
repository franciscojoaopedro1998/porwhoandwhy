import { type DiscoveryCategory, slugify } from "@pww/shared";
import { authors } from "./feed-data";
import { createLocalStore, useLocalStore } from "./local-store";

/**
 * Grupos de pesquisa: membros que investigam juntos e vendem a pesquisa em conjunto.
 * A receita de cada venda é dividida automaticamente pelas percentagens acordadas (soma = 100%),
 * aceites por todos os membros ANTES da primeira venda (condições definidas — regra 9).
 */
export type GroupRole = "lead" | "researcher" | "reviewer";
export type GroupMember = {
  slug: string;
  name: string;
  ref: string;
  role: GroupRole;
  share: number;
};

export type ResearchGroup = {
  slug: string;
  name: string;
  description: string;
  categories: DiscoveryCategory[];
  region: string;
  createdAt: string;
  open: boolean;
  members: GroupMember[];
  /** ids das publicações do grupo (feed) */
  publications: string[];
  stats: { sold: number; earnings: number };
};

const member = (key: keyof typeof authors, role: GroupRole, share: number): GroupMember => ({
  slug: authors[key].slug,
  name: authors[key].name,
  ref: authors[key].ref,
  role,
  share,
});

export const seedGroups: ResearchGroup[] = [
  {
    slug: "litoral-sul-research",
    name: "Litoral Sul Research",
    description:
      "Grupo de investigação de campo no litoral de Benguela, Namibe e Huíla: pescas, turismo e cadeias de frio.",
    categories: ["suppliers_producers", "tourism_hospitality"],
    region: "Benguela · Namibe · Huíla",
    createdAt: "2025-06-01T09:00:00Z",
    open: true,
    members: [
      member("mateus", "lead", 40),
      member("rosa", "researcher", 40),
      member("ana", "reviewer", 20),
    ],
    publications: ["f-117", "f-126"],
    stats: { sold: 46, earnings: 1_380_000 },
  },
  {
    slug: "observatorio-urbano-de-luanda",
    name: "Observatório Urbano de Luanda",
    description:
      "Preços, mercados e economia circular em Luanda. Séries semanais comparáveis e verificadas.",
    categories: ["market_research", "innovation_technology"],
    region: "Luanda",
    createdAt: "2025-09-10T09:00:00Z",
    open: false,
    members: [member("helena", "lead", 60), member("joel", "researcher", 40)],
    publications: ["f-131"],
    stats: { sold: 18, earnings: 420_000 },
  },
];

const created = createLocalStore<ResearchGroup[]>("pww-demo-groups-v1", []);
export const useCreatedGroups = () => useLocalStore(created);
export const allGroups = () => [...created.read(), ...seedGroups];

export function createGroup(
  input: Omit<ResearchGroup, "slug" | "createdAt" | "publications" | "stats">,
) {
  const taken = new Set(allGroups().map((g) => g.slug));
  let slug = slugify(input.name, 50);
  for (let i = 2; taken.has(slug); i++) slug = `${slugify(input.name, 46)}-${i}`;
  const group: ResearchGroup = {
    ...input,
    slug,
    createdAt: new Date().toISOString(),
    publications: [],
    stats: { sold: 0, earnings: 0 },
  };
  created.set((prev) => [group, ...prev]);
  return group;
}

export const shareTotal = (members: Pick<GroupMember, "share">[]) =>
  members.reduce((sum, m) => sum + m.share, 0);
