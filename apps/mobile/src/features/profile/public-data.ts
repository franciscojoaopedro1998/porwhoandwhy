import { type DiscoveryCategory, type MemberRole, memberSlug, type Province } from "@pww/shared";

import { DEMO_DISCOVERIES } from "@/features/discover";
import { DEMO_MISSIONS } from "@/features/missions/data";

/**
 * Perfis públicos — DADOS FICTÍCIOS (modo demonstração). Espelha a estrutura da web
 * (`apps/web/src/features/profiles.ts`): pessoas que publicam descobertas e organizações
 * que publicam missões. Em produção os agregados vêm calculados da API.
 */

export type PublicReview = {
  id: string;
  author: string;
  authorKind: "organization" | "member";
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  at: string;
  about?: string;
};

export type PublicProfile = {
  slug: string;
  name: string;
  ref: string;
  role: MemberRole;
  verified: boolean;
  province: Province;
  bio: string;
  since: string;
  skills: string[];
  languages: string[];
  badges: string[];
  followers: number;
  showEarnings: boolean;
  stats: {
    published: number;
    verified: number;
    sold: number;
    earnings: number;
    missionsCompleted: number;
  };
  reviews: PublicReview[];
};

const review = (
  id: string,
  author: string,
  rating: PublicReview["rating"],
  text: string,
  at: string,
  about?: string,
): PublicReview => ({ id, author, authorKind: "organization", rating, text, at, about });

export const PUBLIC_PROFILES: PublicProfile[] = [
  {
    slug: memberSlug("Mateus Kiluanji"),
    name: "Mateus Kiluanji",
    ref: "PWW-ANG-000204",
    role: "field_researcher",
    verified: true,
    province: "Benguela",
    bio: "Investigador de campo no litoral de Benguela. Pescas, cadeias de frio e comércio informal. Trabalho sempre com autorização de quem entrevisto.",
    since: "2025-02-10T09:00:00Z",
    skills: ["Entrevistas", "Cadeias de abastecimento", "Pescas", "Fotografia de campo"],
    languages: ["Português", "Umbundu", "Inglês"],
    badges: ["Field Researcher certificado", "100% das evidências aceites"],
    followers: 1240,
    showEarnings: true,
    stats: { published: 34, verified: 31, sold: 58, earnings: 1_845_000, missionsCompleted: 12 },
    reviews: [
      review(
        "rv1",
        "Distribuidora de pescado (demo)",
        5,
        "Dados exactos e contactos que realmente atenderam. Fechámos fornecimento com a associação em três semanas.",
        "2026-12-02T10:00:00Z",
        "Pescadores artesanais com excedente regular de carapau",
      ),
      review(
        "rv2",
        "Associação Empresarial (demo)",
        5,
        "Cumpriu a missão antes do prazo, com fichas completas e fotografias autorizadas.",
        "2026-10-18T10:00:00Z",
      ),
      review(
        "rv3",
        "Consultora agrícola (demo)",
        4,
        "Muito bom trabalho de campo. Faltou detalhe sobre preços sazonais, que veio depois numa actualização.",
        "2026-08-07T10:00:00Z",
      ),
    ],
  },
  {
    slug: memberSlug("Rosa Tchilombo"),
    name: "Rosa Tchilombo",
    ref: "PWW-ANG-000311",
    role: "field_researcher",
    verified: true,
    province: "Huíla",
    bio: "Turismo e hospitalidade no Sul. Mapeio alojamentos e experiências locais com dados verificados.",
    since: "2024-11-01T09:00:00Z",
    skills: ["Turismo", "Mapeamento", "Fotografia"],
    languages: ["Português", "Inglês", "Nyaneka"],
    badges: ["Field Researcher certificado", "Membro fundador"],
    followers: 1530,
    showEarnings: true,
    stats: { published: 41, verified: 39, sold: 77, earnings: 2_410_000, missionsCompleted: 15 },
    reviews: [
      review(
        "rv7",
        "Plataforma de turismo (demo)",
        5,
        "O melhor mapeamento de alojamentos que comprámos. Contactos todos autorizados.",
        "2026-12-08T10:00:00Z",
        "Feira de artesanato atrai compradores estrangeiros",
      ),
      review(
        "rv8",
        "Agência de viagens (demo)",
        5,
        "Rigor e rapidez. Recomendamos.",
        "2026-10-01T10:00:00Z",
      ),
    ],
  },
  {
    slug: memberSlug("Nzinga Domingos"),
    name: "Nzinga Domingos",
    ref: "PWW-ANG-000128",
    role: "explorer",
    verified: true,
    province: "Huambo",
    bio: "Exploradora no Planalto Central. Agricultura, cooperativas e fornecedores locais.",
    since: "2026-03-14T09:00:00Z",
    skills: ["Pesquisa de mercado", "Entrevistas", "Fotografia de campo", "Agricultura"],
    languages: ["Português", "Umbundu"],
    badges: ["Explorer verificada"],
    followers: 214,
    showEarnings: true,
    stats: { published: 8, verified: 5, sold: 6, earnings: 148_000, missionsCompleted: 2 },
    reviews: [
      review(
        "rv11",
        "Torrefacção (demo)",
        5,
        "A cooperativa era exactamente o que procurávamos.",
        "2026-11-02T10:00:00Z",
        "Produtores locais de café com capacidade para o mercado regional",
      ),
    ],
  },
  {
    slug: memberSlug("Equipa de verificação"),
    name: "Equipa de verificação",
    ref: "PWW-OPS-000001",
    role: "operations",
    verified: true,
    province: "Luanda",
    bio: "Equipa de investigação da rede: confirma fontes, cruza evidências e publica relatórios com metodologia revista.",
    since: "2025-01-01T09:00:00Z",
    skills: [],
    languages: ["Português", "Inglês"],
    badges: ["Organização verificada"],
    followers: 0,
    showEarnings: false,
    stats: { published: 0, verified: 0, sold: 0, earnings: 0, missionsCompleted: 0 },
    reviews: [],
  },
  {
    slug: memberSlug("AgroLink Angola (demo)"),
    name: "AgroLink Angola",
    ref: "PWW-ORG-000014",
    role: "organization",
    verified: true,
    province: "Huambo",
    bio: "Agro-indústria no Planalto Central à procura de fornecedores e de dados de campo fiáveis.",
    since: "2025-01-01T09:00:00Z",
    skills: [],
    languages: ["Português", "Inglês"],
    badges: ["Organização verificada", "Comprador activo"],
    followers: 0,
    showEarnings: false,
    stats: { published: 0, verified: 0, sold: 12, earnings: 0, missionsCompleted: 0 },
    reviews: [
      review(
        "rv20",
        "Mateus Kiluanji",
        5,
        "Briefing claro e pagamento dentro do prazo. Voltaria a aceitar missão.",
        "2026-11-12T10:00:00Z",
        "Mapeamento de produtores em Malanje",
      ),
    ],
  },
  {
    slug: memberSlug("Observatório de Preços (demo)"),
    name: "Observatório de Preços",
    ref: "PWW-ORG-000021",
    role: "organization",
    verified: true,
    province: "Luanda",
    bio: "Publica missões de recolha de preços em mercados informais e compra séries comparáveis para análise.",
    since: "2025-01-01T09:00:00Z",
    skills: [],
    languages: ["Português"],
    badges: ["Organização verificada"],
    followers: 0,
    showEarnings: false,
    stats: { published: 0, verified: 0, sold: 21, earnings: 0, missionsCompleted: 0 },
    reviews: [
      review(
        "rv21",
        "Rosa Tchilombo",
        4,
        "Missão exigente mas bem organizada. Os critérios de evidência ajudam no terreno.",
        "2026-12-01T10:00:00Z",
        "Inquérito de preços em mercados informais",
      ),
    ],
  },
];

export const isOrganizationProfile = (profile: Pick<PublicProfile, "role">) =>
  profile.role === "organization" || profile.role === "operations";

export const findPublicProfile = (slug: string) =>
  PUBLIC_PROFILES.find((profile) => profile.slug === slug);

/** Publicações já normalizadas (descoberta ou missão), para a lista do perfil. */
export type ProfilePublication = {
  id: string;
  kind: "discovery" | "mission";
  title: string;
  summary: string;
  category: DiscoveryCategory;
  region: string;
  date: string;
};

/** Publicações: descobertas (pessoa) ou missões (organização). */
export const publicationsOf = (profile: PublicProfile): ProfilePublication[] => {
  if (isOrganizationProfile(profile)) {
    return DEMO_MISSIONS.filter((mission) => memberSlug(mission.organization) === profile.slug).map(
      (mission) => ({
        id: mission.id,
        kind: "mission" as const,
        title: mission.title,
        summary: mission.summary,
        category: mission.category,
        region: mission.region,
        date: mission.deadline,
      }),
    );
  }
  return DEMO_DISCOVERIES.filter(
    (discovery) => memberSlug(discovery.author.name) === profile.slug,
  ).map((discovery) => ({
    id: discovery.id,
    kind: "discovery" as const,
    title: discovery.title,
    summary: discovery.summary,
    category: discovery.category,
    region: discovery.location?.label ?? "—",
    date: discovery.updatedAt,
  }));
};

export const ratingAverage = (profile: PublicProfile) =>
  profile.reviews.length === 0
    ? 0
    : Math.round(
        (profile.reviews.reduce((sum, item) => sum + item.rating, 0) / profile.reviews.length) * 10,
      ) / 10;

/** Verificação de perfil do próprio membro (para mostrar "Editar perfil"). */
export const isOwnProfile = (profile: PublicProfile, name: string | undefined) =>
  Boolean(name) && memberSlug(name ?? "") === profile.slug;
