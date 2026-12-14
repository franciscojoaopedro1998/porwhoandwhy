import {
  type DiscoveryCategory,
  type EvidenceKind,
  type MemberRole,
  memberSlug,
  type Province,
  provinceOf,
  publicationSlug,
} from "@pww/shared";

/**
 * Feed público — DADOS FICTÍCIOS de demonstração. Pessoas, organizações, números e contactos são exemplos.
 * Em produção, a API só devolve `locked` a quem tem acesso (desbloqueio ou plano); aqui o ecrã respeita
 * a mesma regra e nunca mostra `locked` sem acesso.
 */
export type FeedAuthor = {
  id: string;
  name: string;
  ref: string;
  role: MemberRole;
  verified: boolean;
  /** Perfil público: /u/<slug> */
  slug: string;
};

type AuthorInput = Omit<FeedAuthor, "slug">;

export type LockedData = {
  includes: string[];
  details: string;
  data: [string, string][];
  contacts: { role: string; channel: string }[];
  sources: string[];
  method: string;
};

export type FeedItem = {
  id: string;
  kind: "discovery" | "report" | "mission";
  ref: string;
  /** URL pública: /d/<slug> (título + número da referência). */
  slug: string;
  province?: Province;
  createdAt: string;
  featured?: boolean;
  author: FeedAuthor;
  title: string;
  teaser: string;
  category: DiscoveryCategory;
  region: string;
  stats: { interested: number; saves: number; views: number };
  evidence: { id: string; kind: EvidenceKind }[];
  proof?: { by: string; at: string; note: string };
  /** Preço em AOA para desbloquear (descobertas e relatórios). Missões nunca têm preço. */
  price?: number;
  locked?: LockedData;
  report?: { pages: number; period: string };
  mission?: {
    budget: number;
    deadline: string;
    slots: { taken: number; total: number };
    fieldwork: boolean;
  };
};

export const BUSINESS_PLAN_PRICE = 45_000;

type FeedItemInput = Omit<FeedItem, "slug" | "province" | "author"> & { author: AuthorInput };

const withAuthorSlug = (a: AuthorInput): FeedAuthor => ({ ...a, slug: memberSlug(a.name) });

/** Completa os dados de demo como a API fará: slug da publicação, província normalizada e slug do autor. */
const finish = (items: FeedItemInput[]): FeedItem[] =>
  items.map((item) => ({
    ...item,
    author: withAuthorSlug(item.author),
    slug: publicationSlug(item.title, item.ref),
    province: provinceOf(item.region),
  }));

const ops = "Equipa de verificação";
const ev = (id: string, kinds: EvidenceKind[]) =>
  kinds.map((kind, i) => ({ id: `${id}-e${i}`, kind }));

const authorInputs = {
  mateus: {
    id: "a-mateus",
    name: "Mateus Kiluanji",
    ref: "PWW-ANG-000094",
    role: "field_researcher",
    verified: true,
  },
  helena: {
    id: "a-helena",
    name: "Helena Sambo",
    ref: "PWW-ANG-000052",
    role: "explorer",
    verified: true,
  },
  joel: {
    id: "a-joel",
    name: "Joel Muhongo",
    ref: "PWW-ANG-000110",
    role: "explorer",
    verified: true,
  },
  rosa: {
    id: "a-rosa",
    name: "Rosa Tchilombo",
    ref: "PWW-ANG-000071",
    role: "field_researcher",
    verified: true,
  },
  paulo: {
    id: "a-paulo",
    name: "Paulo Cassoma",
    ref: "PWW-ANG-000088",
    role: "member",
    verified: false,
  },
  ana: {
    id: "a-ana",
    name: "Ana Lutonda",
    ref: "PWW-ANG-000066",
    role: "explorer",
    verified: true,
  },
  research: {
    id: "a-research",
    name: "POR WHO? & WHY? Research",
    ref: "PWW-ORG-0001",
    role: "operations",
    verified: true,
  },
  assoc: {
    id: "a-assoc",
    name: "Associação Empresarial (demo)",
    ref: "PWW-ORG-0014",
    role: "organization",
    verified: true,
  },
  agro: {
    id: "a-agro",
    name: "Agro-indústria (demo)",
    ref: "PWW-ORG-0021",
    role: "organization",
    verified: true,
  },
} satisfies Record<string, AuthorInput>;

export const authors = Object.fromEntries(
  Object.entries(authorInputs).map(([key, value]) => [key, withAuthorSlug(value)]),
) as Record<keyof typeof authorInputs, FeedAuthor>;

export const feedItems: FeedItem[] = finish([
  {
    id: "f-117",
    kind: "discovery",
    ref: "PWW-DISC-00117",
    createdAt: "2026-12-11T08:40:00Z",
    featured: true,
    author: authors.mateus,
    title: "Pescadores artesanais com excedente regular de carapau",
    teaser:
      "Comunidade de 40 pescadores com excedente semanal na época alta. Hoje vendem a intermediários a preço baixo e procuram compradores com transporte refrigerado. Capacidade estimada e condições de entrega confirmadas no terreno.",
    category: "suppliers_producers",
    region: "Baía Farta, Benguela",
    stats: { interested: 128, saves: 46, views: 2310 },
    evidence: ev("f-117", ["photo", "photo", "video", "document"]),
    proof: {
      by: ops,
      at: "2026-12-09T15:00:00Z",
      note: "Actividade e volumes confirmados por visita e registo da associação.",
    },
    price: 15_000,
    locked: {
      includes: [
        "Volumes por semana",
        "2 contactos autorizados",
        "Preços praticados",
        "4 evidências",
      ],
      details:
        "A associação reúne 40 pescadores com 12 embarcações. Na época alta (Junho–Setembro) o excedente médio é de 3 a 4 toneladas por semana. Não existe câmara frigorífica local; a perda estimada é de 15% em dias de calor.",
      data: [
        ["Excedente semanal (época alta)", "3–4 t"],
        ["Preço actual ao intermediário", "≈ 450 Kz/kg"],
        ["Embarcações", "12"],
        ["Dias de descarga", "Terça a sábado"],
      ],
      contacts: [
        { role: "Presidente da associação", channel: "Telefone · +244 900 000 117 (exemplo)" },
        { role: "Tesoureira", channel: "WhatsApp · +244 900 000 118 (exemplo)" },
      ],
      sources: [
        "Visita à praia de descarga",
        "Registo de capturas da associação",
        "Entrevista ao presidente",
      ],
      method: "Visita presencial com autorização · 2 dias de observação",
    },
  },
  {
    id: "f-m12",
    kind: "mission",
    ref: "PWW-MSN-0012",
    createdAt: "2026-12-11T07:30:00Z",
    featured: true,
    author: authors.assoc,
    title: "Business Opportunity Mapping na feira empresarial de Luanda",
    teaser:
      "Procuramos 12 exploradores para identificar 50 empresas, fornecedores e oportunidades de parceria entre os expositores. Credencial de explorador fornecida pela organização.",
    category: "business_opportunities",
    region: "Luanda",
    stats: { interested: 312, saves: 88, views: 5120 },
    evidence: [],
    mission: {
      budget: 450_000,
      deadline: "2027-01-20T18:00:00Z",
      slots: { taken: 8, total: 12 },
      fieldwork: true,
    },
  },
  {
    id: "f-r08",
    kind: "report",
    ref: "PWW-RPT-0008",
    createdAt: "2026-12-10T16:00:00Z",
    featured: true,
    author: authors.research,
    title: "Preços de materiais de construção em Luanda — 4.º trimestre",
    teaser:
      "Levantamento em 6 mercados e 22 armazenistas ao longo de 4 semanas: cimento, varão, blocos e chapas. Variação semanal, diferenças entre municípios e tendências para o 1.º trimestre.",
    category: "market_research",
    region: "Luanda",
    stats: { interested: 204, saves: 131, views: 3890 },
    evidence: ev("f-r08", ["document", "document"]),
    proof: {
      by: ops,
      at: "2026-12-08T10:00:00Z",
      note: "Metodologia e amostra revistas pela equipa.",
    },
    price: 35_000,
    report: { pages: 28, period: "Out–Dez 2026" },
    locked: {
      includes: [
        "Tabelas por município",
        "Série semanal",
        "Lista de armazenistas",
        "Relatório PDF",
      ],
      details:
        "O preço do saco de cimento variou 8% entre municípios. Viana e Cacuaco apresentam os valores mais baixos; a diferença é explicada sobretudo pelo custo de transporte desde o porto.",
      data: [
        ["Mercados visitados", "6"],
        ["Armazenistas", "22"],
        ["Produtos acompanhados", "14"],
        ["Variação máxima (cimento)", "8%"],
      ],
      contacts: [
        {
          role: "Armazenistas que autorizaram contacto",
          channel: "15 contactos comerciais (exemplo)",
        },
      ],
      sources: ["Inquérito semanal presencial", "Preçários afixados", "Facturas pró-forma"],
      method: "Inquérito presencial semanal · 4 semanas",
    },
  },
  {
    id: "f-124",
    kind: "discovery",
    ref: "PWW-DISC-00124",
    createdAt: "2026-12-10T11:20:00Z",
    author: authors.joel,
    title: "Escolas e postos de saúde com painéis solares parados",
    teaser:
      "Pelo menos 9 instalações com sistemas solares avariados por falta de técnicos locais e peças. Responsáveis interessados em contratos de manutenção.",
    category: "problems_needs",
    region: "Sumbe, Cuanza Sul",
    stats: { interested: 77, saves: 29, views: 1404 },
    evidence: ev("f-124", ["photo", "photo", "photo"]),
    proof: {
      by: ops,
      at: "2026-12-09T09:30:00Z",
      note: "Avarias confirmadas em 9 locais por fotografias datadas.",
    },
    price: 12_000,
    locked: {
      includes: ["Lista das 9 instalações", "Tipo de avaria", "3 contactos autorizados"],
      details:
        "Os sistemas foram instalados entre 2019 e 2021. A maioria das avarias está nos inversores e nas baterias. Nenhuma instalação tem contrato de manutenção.",
      data: [
        ["Instalações afectadas", "9"],
        ["Avaria mais comum", "Inversor"],
        ["Tempo médio parado", "≈ 11 meses"],
      ],
      contacts: [
        { role: "Direcções das escolas (3)", channel: "Contactos institucionais (exemplo)" },
      ],
      sources: ["Visitas às instalações", "Conversa com directores"],
      method: "Visita presencial · registo fotográfico",
    },
  },
  {
    id: "f-126",
    kind: "discovery",
    ref: "PWW-DISC-00126",
    createdAt: "2026-12-09T18:05:00Z",
    author: authors.rosa,
    title: "18 casas de hóspedes sem presença online no Lubango",
    teaser:
      "Mapeamento de alojamentos locais com capacidade, preços e serviços. A maioria só recebe reservas por telefone e quer chegar a turistas estrangeiros.",
    category: "tourism_hospitality",
    region: "Lubango, Huíla",
    stats: { interested: 96, saves: 52, views: 1880 },
    evidence: ev("f-126", ["photo", "photo", "photo", "photo", "photo"]),
    proof: { by: ops, at: "2026-12-07T14:00:00Z", note: "Actividade confirmada em 18 locais." },
    price: 18_000,
    locked: {
      includes: ["Ficha de 18 alojamentos", "Capacidade e preços", "Contactos autorizados"],
      details:
        "Capacidade total de 142 quartos. Preço médio por noite entre 15 000 e 35 000 Kz. 14 dos 18 proprietários aceitaram ser contactados por plataformas de reserva.",
      data: [
        ["Alojamentos", "18"],
        ["Quartos (total)", "142"],
        ["Aceitam contacto", "14 de 18"],
      ],
      contacts: [{ role: "Proprietários (14)", channel: "Telefone e e-mail (exemplo)" }],
      sources: ["Visita a cada alojamento"],
      method: "Mapeamento presencial · 6 dias",
    },
  },
  {
    id: "f-m17",
    kind: "mission",
    ref: "PWW-MSN-0017",
    createdAt: "2026-12-09T09:00:00Z",
    author: authors.agro,
    title: "Identificar produtores de milho com capacidade de fornecimento",
    teaser:
      "Produtores com mais de 5 toneladas por campanha e acesso a transporte. Entrevistas com consentimento e ficha por produtor.",
    category: "suppliers_producers",
    region: "Huambo",
    stats: { interested: 141, saves: 37, views: 2201 },
    evidence: [],
    mission: {
      budget: 300_000,
      deadline: "2027-01-31T18:00:00Z",
      slots: { taken: 5, total: 10 },
      fieldwork: true,
    },
  },
  {
    id: "f-127",
    kind: "discovery",
    ref: "PWW-DISC-00127",
    createdAt: "2026-12-08T13:40:00Z",
    author: authors.paulo,
    title: "Unidades familiares de fuba de mandioca procuram distribuição",
    teaser:
      "Duas unidades produzem fuba embalada com regularidade e querem chegar a supermercados em Luanda. Produto com registo sanitário em curso.",
    category: "suppliers_producers",
    region: "Uíge",
    stats: { interested: 63, saves: 21, views: 970 },
    evidence: ev("f-127", ["photo", "document"]),
    proof: {
      by: ops,
      at: "2026-12-06T12:00:00Z",
      note: "Produção observada; registo sanitário por confirmar.",
    },
    price: 10_000,
    locked: {
      includes: ["Capacidade mensal", "Preço à porta", "Contactos autorizados"],
      details: "Produção conjunta de cerca de 2 toneladas por mês. Embalagens de 1 kg e 5 kg.",
      data: [
        ["Produção mensal", "≈ 2 t"],
        ["Embalagens", "1 kg · 5 kg"],
      ],
      contacts: [{ role: "Responsável da unidade", channel: "Telefone (exemplo)" }],
      sources: ["Visita às unidades"],
      method: "Visita presencial",
    },
  },
  {
    id: "f-130",
    kind: "discovery",
    ref: "PWW-DISC-00130",
    createdAt: "2026-12-07T10:15:00Z",
    author: authors.ana,
    title: "Empresa de logística procura agentes para pontos de recolha",
    teaser:
      "Operador nacional quer abrir 6 pontos de recolha de encomendas no Leste e procura comerciantes locais como agentes.",
    category: "qualified_leads",
    region: "Luena, Moxico",
    stats: { interested: 158, saves: 64, views: 2760 },
    evidence: ev("f-130", ["document"]),
    proof: {
      by: ops,
      at: "2026-12-05T16:00:00Z",
      note: "Intenção confirmada pela empresa por escrito.",
    },
    price: 8_000,
    locked: {
      includes: ["Requisitos para agentes", "Condições comerciais", "Contacto da empresa"],
      details:
        "A empresa oferece comissão por encomenda e formação. Requisitos: loja aberta 6 dias por semana e espaço para 30 volumes.",
      data: [
        ["Pontos a abrir", "6"],
        ["Espaço mínimo", "30 volumes"],
      ],
      contacts: [{ role: "Responsável de expansão", channel: "E-mail institucional (exemplo)" }],
      sources: ["Carta de intenção da empresa"],
      method: "Contacto directo e documento escrito",
    },
  },
  {
    id: "f-r05",
    kind: "report",
    ref: "PWW-RPT-0005",
    createdAt: "2026-12-05T09:00:00Z",
    author: authors.research,
    title: "Turismo comunitário no Namibe: operadores, preços e procura",
    teaser:
      "Retrato de 23 operadores locais, pacotes oferecidos, sazonalidade e canais de reserva. Inclui oportunidades para plataformas de reserva e agências.",
    category: "tourism_hospitality",
    region: "Namibe",
    stats: { interested: 89, saves: 70, views: 1650 },
    evidence: ev("f-r05", ["document"]),
    proof: { by: ops, at: "2026-12-03T11:00:00Z", note: "Dados de campo revistos." },
    price: 25_000,
    report: { pages: 19, period: "Set–Nov 2026" },
    locked: {
      includes: ["Ficha de 23 operadores", "Preços por pacote", "Relatório PDF"],
      details:
        "A época alta concentra 70% das reservas. Só 4 operadores aceitam pagamento electrónico.",
      data: [
        ["Operadores", "23"],
        ["Reservas na época alta", "70%"],
      ],
      contacts: [
        { role: "Operadores que autorizaram contacto", channel: "19 contactos (exemplo)" },
      ],
      sources: ["Entrevistas a operadores", "Visitas a pontos turísticos"],
      method: "Inquérito presencial",
    },
  },
  {
    id: "f-128",
    kind: "discovery",
    ref: "PWW-DISC-00128",
    createdAt: "2026-12-04T15:30:00Z",
    author: {
      id: "a-nzinga",
      name: "Nzinga Domingos",
      ref: "PWW-ANG-000128",
      role: "explorer",
      verified: true,
    },
    title: "Produtores locais de café com capacidade para o mercado regional",
    teaser:
      "Quatro produtores na Caála com colheita regular entre Maio e Agosto. Vendem hoje a intermediários sem contrato e procuram compradores directos.",
    category: "suppliers_producers",
    region: "Caála, Huambo",
    stats: { interested: 112, saves: 58, views: 2015 },
    evidence: ev("f-128", ["photo", "photo", "document"]),
    proof: {
      by: ops,
      at: "2026-10-12T15:10:00Z",
      note: "Actividade confirmada por fotografias e registo de produção.",
    },
    price: 12_000,
    locked: {
      includes: ["Volumes por campanha", "Contacto da cooperativa", "3 evidências"],
      details:
        "Produção conjunta estimada em 6 toneladas por campanha. Secagem ao sol; armazém comunitário com capacidade limitada.",
      data: [
        ["Produtores", "4"],
        ["Produção estimada", "≈ 6 t/campanha"],
        ["Época de colheita", "Maio–Agosto"],
      ],
      contacts: [{ role: "Presidente da cooperativa", channel: "Telefone (exemplo)" }],
      sources: ["Visita à cooperativa", "Entrevista ao presidente"],
      method: "Visita presencial com autorização",
    },
  },
  {
    id: "f-m19",
    kind: "mission",
    ref: "PWW-MSN-0019",
    createdAt: "2026-12-03T08:00:00Z",
    author: {
      id: "a-obs",
      name: "Observatório de Preços (demo)",
      ref: "PWW-ORG-0030",
      role: "organization",
      verified: true,
    },
    title: "Inquérito semanal de preços de produtos básicos",
    teaser: "Registar o preço de 12 produtos em dois mercados por semana, durante 3 meses.",
    category: "market_research",
    region: "Luanda",
    stats: { interested: 205, saves: 41, views: 3300 },
    evidence: [],
    mission: {
      budget: 120_000,
      deadline: "2027-03-01T18:00:00Z",
      slots: { taken: 9, total: 15 },
      fieldwork: false,
    },
  },
  {
    id: "f-131",
    kind: "discovery",
    ref: "PWW-DISC-00131",
    createdAt: "2026-12-02T12:00:00Z",
    author: authors.helena,
    title: "Oficina de reciclagem de plástico quer parceiros de recolha",
    teaser:
      "Pequena oficina transforma plástico em mobiliário urbano e procura escolas e empresas para recolha regular.",
    category: "innovation_technology",
    region: "Cazenga, Luanda",
    stats: { interested: 84, saves: 33, views: 1290 },
    evidence: ev("f-131", ["photo", "video"]),
    proof: {
      by: ops,
      at: "2026-11-30T10:00:00Z",
      note: "Oficina visitada; capacidade por confirmar.",
    },
    price: 9_000,
    locked: {
      includes: ["Capacidade de processamento", "Contacto do fundador"],
      details:
        "Processa cerca de 800 kg de plástico por mês; precisa de 2 toneladas para operar a plena capacidade.",
      data: [["Processamento actual", "≈ 800 kg/mês"]],
      contacts: [{ role: "Fundador", channel: "Telefone (exemplo)" }],
      sources: ["Visita à oficina"],
      method: "Visita presencial",
    },
  },
]);

/** Publicações que "chegam" durante a sessão (simula o feed ao vivo). */
export const incomingItems: FeedItem[] = finish([
  {
    id: "f-133",
    kind: "discovery",
    ref: "PWW-DISC-00133",
    createdAt: new Date().toISOString(),
    author: authors.rosa,
    title: "Cooperativa de mel de Malanje com excedente para exportação",
    teaser:
      "Produção acima da procura local e certificação sanitária em curso. Procuram compradores regionais.",
    category: "suppliers_producers",
    region: "Malanje",
    stats: { interested: 3, saves: 1, views: 41 },
    evidence: ev("f-133", ["photo", "photo"]),
    proof: { by: ops, at: new Date().toISOString(), note: "Produção confirmada por visita." },
    price: 12_000,
    locked: {
      includes: ["Volumes", "Contacto autorizado"],
      details: "Excedente estimado de 1,2 t por ano.",
      data: [["Excedente anual", "≈ 1,2 t"]],
      contacts: [{ role: "Coordenador", channel: "Telefone (exemplo)" }],
      sources: ["Visita"],
      method: "Visita presencial",
    },
  },
  {
    id: "f-134",
    kind: "discovery",
    ref: "PWW-DISC-00134",
    createdAt: new Date().toISOString(),
    author: authors.joel,
    title: "Mercado municipal sem fornecedor de gelo",
    teaser: "Vendedores de peixe compram gelo a 40 km. Interesse em fornecedor local.",
    category: "problems_needs",
    region: "Porto Amboim, Cuanza Sul",
    stats: { interested: 2, saves: 0, views: 18 },
    evidence: ev("f-134", ["photo"]),
    price: 6_000,
    locked: {
      includes: ["Procura estimada", "Contactos"],
      details: "Procura estimada de 600 kg de gelo por dia.",
      data: [["Procura diária", "≈ 600 kg"]],
      contacts: [{ role: "Associação de vendedores", channel: "Telefone (exemplo)" }],
      sources: ["Conversa com vendedores"],
      method: "Observação",
    },
  },
]);

export const allFeedItems = () => [...incomingItems, ...feedItems];
