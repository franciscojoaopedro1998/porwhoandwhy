import { type MemberRole, memberSlug, type Province } from "@pww/shared";
import { queryOptions } from "@tanstack/react-query";
import { authors, type FeedItem, feedItems } from "./feed-data";

/**
 * Perfis públicos — DADOS FICTÍCIOS de demonstração. Em produção vêm da API (agregados calculados no
 * servidor a partir de descobertas verificadas, vendas, missões concluídas e avaliações de compradores).
 */
export type Review = {
  id: string;
  author: string;
  authorKind: "organization" | "member";
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  at: string;
  about?: string;
};

export type Profile = {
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
  /** O membro escolhe se o valor arrecadado é público (perfil configurável). */
  showEarnings: boolean;
  stats: {
    published: number;
    verified: number;
    sold: number;
    /** AOA recebidos na rede (vendas + missões). */
    earnings: number;
    missionsCompleted: number;
  };
  reviews: Review[];
};

const r = (
  id: string,
  author: string,
  rating: Review["rating"],
  text: string,
  at: string,
  about?: string,
  authorKind: Review["authorKind"] = "organization",
): Review => ({ id, author, authorKind, rating, text, at, about });

const base = (key: keyof typeof authors) => {
  const a = authors[key];
  return { slug: a.slug, name: a.name, ref: a.ref, role: a.role, verified: a.verified };
};

export const profiles: Profile[] = [
  {
    ...base("mateus"),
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
      r(
        "rv1",
        "Distribuidora de pescado (demo)",
        5,
        "Dados exactos e contactos que realmente atenderam. Fechámos fornecimento com a associação em três semanas.",
        "2026-12-02T10:00:00Z",
        "Pescadores artesanais com excedente regular de carapau",
      ),
      r(
        "rv2",
        "Associação Empresarial (demo)",
        5,
        "Cumpriu a missão antes do prazo, com fichas completas e fotografias autorizadas.",
        "2026-10-18T10:00:00Z",
      ),
      r(
        "rv3",
        "Consultora agrícola (demo)",
        4,
        "Muito bom trabalho de campo. Faltou detalhe sobre preços sazonais, que veio depois numa actualização.",
        "2026-08-07T10:00:00Z",
      ),
    ],
  },
  {
    ...base("helena"),
    province: "Luanda",
    bio: "Pesquisa de preços e mercados urbanos em Luanda. Gosto de transformar observação em tabelas comparáveis.",
    since: "2025-05-03T09:00:00Z",
    skills: ["Pesquisa de mercado", "Análise de preços", "Inquéritos"],
    languages: ["Português", "Inglês"],
    badges: ["Top contribuidora · Pesquisa de mercado"],
    followers: 860,
    showEarnings: false,
    stats: { published: 21, verified: 18, sold: 44, earnings: 1_120_000, missionsCompleted: 9 },
    reviews: [
      r(
        "rv4",
        "Observatório de Preços (demo)",
        5,
        "Séries semanais consistentes e bem documentadas.",
        "2026-11-20T10:00:00Z",
      ),
      r(
        "rv5",
        "Retalhista (demo)",
        4,
        "Útil para decidir fornecedores. Gostávamos de ver mais municípios.",
        "2026-09-02T10:00:00Z",
      ),
    ],
  },
  {
    ...base("joel"),
    province: "Cuanza Sul",
    bio: "Energia, escolas e serviços públicos no Cuanza Sul. Mapeio problemas que ainda não têm solução.",
    since: "2025-09-15T09:00:00Z",
    skills: ["Energia solar", "Mapeamento", "Serviços públicos"],
    languages: ["Português"],
    badges: ["Problemas & Necessidades · destaque"],
    followers: 412,
    showEarnings: true,
    stats: { published: 14, verified: 11, sold: 9, earnings: 236_000, missionsCompleted: 4 },
    reviews: [
      r(
        "rv6",
        "Empresa de energia (demo)",
        4,
        "Levantamento claro das instalações paradas. Abriu-nos um mercado novo.",
        "2026-12-09T10:00:00Z",
        "Escolas e postos de saúde com painéis solares parados",
      ),
    ],
  },
  {
    ...base("rosa"),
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
      r(
        "rv7",
        "Plataforma de turismo (demo)",
        5,
        "O melhor mapeamento de alojamentos que comprámos. Contactos todos autorizados.",
        "2026-12-08T10:00:00Z",
        "18 casas de hóspedes sem presença online no Lubango",
      ),
      r(
        "rv8",
        "Agência de viagens (demo)",
        5,
        "Rigor e rapidez. Recomendamos.",
        "2026-10-01T10:00:00Z",
      ),
      r(
        "rv9",
        "Ana Lutonda",
        4,
        "Excelente parceira em missões conjuntas.",
        "2026-07-12T10:00:00Z",
        undefined,
        "member",
      ),
    ],
  },
  {
    ...base("paulo"),
    province: "Uíge",
    bio: "A começar na rede. Agricultura familiar e transformação de mandioca no Uíge.",
    since: "2026-10-20T09:00:00Z",
    skills: ["Agricultura"],
    languages: ["Português", "Kikongo"],
    badges: [],
    followers: 38,
    showEarnings: false,
    stats: { published: 2, verified: 1, sold: 1, earnings: 10_000, missionsCompleted: 0 },
    reviews: [],
  },
  {
    ...base("ana"),
    province: "Moxico",
    bio: "Logística e comércio no Leste. Ligo empresas a agentes locais.",
    since: "2025-04-11T09:00:00Z",
    skills: ["Logística", "Contactos qualificados", "Negociação"],
    languages: ["Português", "Chokwe"],
    badges: ["Contactos qualificados · destaque"],
    followers: 702,
    showEarnings: true,
    stats: { published: 19, verified: 16, sold: 31, earnings: 690_000, missionsCompleted: 7 },
    reviews: [
      r(
        "rv10",
        "Operador logístico (demo)",
        5,
        "Encontrou-nos os agentes certos em Luena.",
        "2026-12-06T10:00:00Z",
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
      r(
        "rv11",
        "Torrefacção (demo)",
        5,
        "A cooperativa era exactamente o que procurávamos.",
        "2026-11-02T10:00:00Z",
        "Produtores locais de café com capacidade para o mercado regional",
      ),
    ],
  },
];

/** Organizações (quem publica missões e compra dados) têm um perfil mais simples, sem credibilidade de explorador. */
const orgProfile = (key: keyof typeof authors, province: Province, bio: string): Profile => ({
  ...base(key),
  province,
  bio,
  since: "2025-01-01T09:00:00Z",
  skills: [],
  languages: ["Português"],
  badges: ["Organização verificada"],
  followers: 0,
  showEarnings: false,
  stats: { published: 0, verified: 0, sold: 0, earnings: 0, missionsCompleted: 0 },
  reviews: [],
});

profiles.push(
  orgProfile(
    "research",
    "Luanda",
    "Equipa de investigação da rede: relatórios com metodologia revista e dados verificados.",
  ),
  orgProfile(
    "assoc",
    "Luanda",
    "Associação empresarial (exemplo de demonstração) que publica missões de mapeamento em feiras.",
  ),
  orgProfile(
    "agro",
    "Huambo",
    "Agro-indústria (exemplo de demonstração) à procura de fornecedores no Planalto Central.",
  ),
);

export const isOrganization = (p: Pick<Profile, "role">) =>
  p.role === "organization" || p.role === "operations";

export const publicationsOf = (slug: string): FeedItem[] =>
  feedItems.filter((i) => i.author.slug === slug);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Usado no loader (SSR, para SEO) e nos componentes. */
export const profileQuery = (slug: string) =>
  queryOptions({
    queryKey: ["profile", slug],
    queryFn: async () => {
      await wait(120);
      return profiles.find((p) => p.slug === slug) ?? null;
    },
  });
