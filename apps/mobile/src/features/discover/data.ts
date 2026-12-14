import type { DiscoveryCategory, DiscoveryStatus, EvidenceKind } from "@pww/shared";

/**
 * DADOS FICTÍCIOS (modo demonstração). Nomes, organizações e valores são exemplos para validar
 * o design — não representam pessoas, empresas ou oportunidades reais.
 */

export type DiscoveryEvidence = {
  id: string;
  kind: EvidenceKind;
  name: string;
};

export type DiscoveryHistory = {
  id: string;
  status: DiscoveryStatus;
  at: string;
  actor: string;
  note?: string;
};

export type Discovery = {
  id: string;
  ref: string | null;
  title: string;
  category: DiscoveryCategory;
  summary: string;
  description: string | null;
  status: DiscoveryStatus;
  location: { label: string; latitude?: number; longitude?: number } | null;
  observedAt: string;
  createdAt: string;
  updatedAt: string;
  sources: string[];
  collectionMethod: string | null;
  evidence: DiscoveryEvidence[];
  history: DiscoveryHistory[];
  author: { ref: string; name: string };
};

const me = { ref: "PWW-ANG-000128", name: "Nzinga Domingos" };
const mateus = { ref: "PWW-ANG-000204", name: "Mateus Kiluanji" };
const rosa = { ref: "PWW-ANG-000311", name: "Rosa Tchilombo" };
const equipa = { ref: "PWW-OPS-000001", name: "Equipa de verificação" };

export const DEMO_DISCOVERIES: Discovery[] = [
  {
    id: "d-117",
    ref: "PWW-DISC-00117",
    title: "Pescadores artesanais com excedente regular de carapau",
    category: "suppliers_producers",
    summary:
      "Pescadores da costa de Luanda com capturas acima da procura local e dificuldade em escoar o excedente.",
    description:
      "Três embarcações registam excedente de carapau em pelo menos quatro dias por semana. O gelo é comprado a retalho e metade do peixe é vendido abaixo do preço de mercado ao fim do dia. Há interesse em acordos com restaurantes e distribuidores.",
    status: "verified",
    location: { label: "Cabo Ledo, Luanda", latitude: -9.6689, longitude: 13.2306 },
    observedAt: "2026-12-05T07:30:00Z",
    createdAt: "2026-12-05T12:10:00Z",
    updatedAt: "2026-12-11T09:10:00Z",
    sources: ["Entrevista ao responsável da cooperativa", "Registo de vendas de quatro dias"],
    collectionMethod: "Visita presencial e observação directa",
    evidence: [
      { id: "e1", kind: "photo", name: "descarga-cabo-ledo.jpg" },
      { id: "e2", kind: "document", name: "registos-vendas.pdf" },
    ],
    history: [
      { id: "h1", status: "registered", at: "2026-12-05T12:10:00Z", actor: mateus.name },
      {
        id: "h2",
        status: "under_review",
        at: "2026-12-06T10:00:00Z",
        actor: equipa.name,
        note: "Fonte directa confirmada por chamada.",
      },
      {
        id: "h3",
        status: "verified",
        at: "2026-12-08T15:20:00Z",
        actor: equipa.name,
        note: "Fotos e registos de venda coerentes com a descrição.",
      },
    ],
    author: mateus,
  },
  {
    id: "d-128",
    ref: "PWW-DISC-00128",
    title: "Produtores locais de café",
    category: "suppliers_producers",
    summary:
      "Pequenos produtores na Gabela com colheita estável e procura crescente de compradores nacionais.",
    description:
      "Cinco produtores trabalham em conjunto na secagem e embalagem. A qualidade melhorou com assistência técnica, mas falta capacidade de transporte para Luanda.",
    status: "verified",
    location: { label: "Gabela, Cuanza Sul" },
    observedAt: "2026-11-18T08:00:00Z",
    createdAt: "2026-11-18T17:40:00Z",
    updatedAt: "2026-12-11T07:40:00Z",
    sources: ["Visita à cooperativa", "Amostras de três lotes"],
    collectionMethod: "Visita presencial",
    evidence: [
      { id: "e3", kind: "photo", name: "cooperativa-gabela.jpg" },
      { id: "e4", kind: "note", name: "notas-de-campo.txt" },
    ],
    history: [
      { id: "h4", status: "registered", at: "2026-11-18T17:40:00Z", actor: me.name },
      { id: "h5", status: "under_review", at: "2026-11-22T09:30:00Z", actor: equipa.name },
      {
        id: "h6",
        status: "verified",
        at: "2026-12-11T07:40:00Z",
        actor: equipa.name,
        note: "Amostras avaliadas; produção confirmada.",
      },
    ],
    author: me,
  },
  {
    id: "d-109",
    ref: "PWW-DISC-00109",
    title: "Cooperativa de mel com excedente",
    category: "suppliers_producers",
    summary: "Cooperativa com produção acima da procura local e certificação sanitária em curso.",
    description: null,
    status: "buyer_confirmed",
    location: { label: "Malanje" },
    observedAt: "2026-07-20T09:00:00Z",
    createdAt: "2026-07-20T18:00:00Z",
    updatedAt: "2026-08-30T12:00:00Z",
    sources: ["Visita à cooperativa", "Documento de produção"],
    collectionMethod: "Visita presencial",
    evidence: [
      { id: "e5", kind: "photo", name: "colmeias.jpg" },
      { id: "e6", kind: "document", name: "producao.pdf" },
    ],
    history: [
      { id: "h7", status: "registered", at: "2026-07-20T18:00:00Z", actor: me.name },
      { id: "h8", status: "verified", at: "2026-08-02T11:00:00Z", actor: equipa.name },
      {
        id: "h9",
        status: "buyer_confirmed",
        at: "2026-08-30T12:00:00Z",
        actor: "Comprador (demo)",
        note: "Encomenda piloto de 120 kg.",
      },
    ],
    author: me,
  },
  {
    id: "d-131",
    ref: "PWW-DISC-00131",
    title: "Fábrica de blocos procura distribuidores",
    category: "business_opportunities",
    summary:
      "Produção em Viana com capacidade para duplicar, à procura de distribuição nas províncias.",
    description: null,
    status: "registered",
    location: { label: "Viana, Luanda" },
    observedAt: "2026-12-09T10:00:00Z",
    createdAt: "2026-12-09T19:00:00Z",
    updatedAt: "2026-12-09T19:00:00Z",
    sources: ["Conversa com o gerente"],
    collectionMethod: "Visita às instalações",
    evidence: [{ id: "e7", kind: "photo", name: "fabrica-viana.jpg" }],
    history: [{ id: "h10", status: "registered", at: "2026-12-09T19:00:00Z", actor: rosa.name }],
    author: rosa,
  },
  {
    id: "d-134",
    ref: "PWW-DISC-00134",
    title: "Feira de artesanato atrai compradores estrangeiros",
    category: "tourism_hospitality",
    summary:
      "Feira mensal em Benguela com visitantes de três países e procura por peças de madeira.",
    description: null,
    status: "verified",
    location: { label: "Benguela" },
    observedAt: "2026-11-28T09:00:00Z",
    createdAt: "2026-11-28T16:00:00Z",
    updatedAt: "2026-12-04T10:00:00Z",
    sources: ["Observação na feira", "Entrevista a três artesãos"],
    collectionMethod: "Observação directa",
    evidence: [{ id: "e8", kind: "photo", name: "feira-benguela.jpg" }],
    history: [
      { id: "h11", status: "registered", at: "2026-11-28T16:00:00Z", actor: mateus.name },
      { id: "h12", status: "verified", at: "2026-12-04T10:00:00Z", actor: equipa.name },
    ],
    author: mateus,
  },
  {
    id: "d-135",
    ref: "PWW-DISC-00135",
    title: "Escassez de embalagens para produtos agrícolas",
    category: "problems_needs",
    summary:
      "Produtores no Huambo perdem margem por falta de embalagens adequadas para transporte.",
    description: null,
    status: "under_review",
    location: { label: "Huambo" },
    observedAt: "2026-12-02T08:00:00Z",
    createdAt: "2026-12-02T14:00:00Z",
    updatedAt: "2026-12-06T09:00:00Z",
    sources: ["Entrevista a dois produtores"],
    collectionMethod: "Entrevista presencial",
    evidence: [{ id: "e9", kind: "note", name: "notas-produtores.txt" }],
    history: [
      { id: "h13", status: "registered", at: "2026-12-02T14:00:00Z", actor: rosa.name },
      { id: "h14", status: "under_review", at: "2026-12-06T09:00:00Z", actor: equipa.name },
    ],
    author: rosa,
  },
  {
    id: "d-137",
    ref: "PWW-DISC-00137",
    title: "Novo operador logístico com cobertura no sul",
    category: "business_opportunities",
    summary:
      "Operador com rotas semanais Lubango–Namibe e capacidade disponível para pequenos volumes.",
    description: null,
    status: "registered",
    location: { label: "Lubango, Huíla" },
    observedAt: "2026-12-07T11:00:00Z",
    createdAt: "2026-12-07T18:00:00Z",
    updatedAt: "2026-12-07T18:00:00Z",
    sources: ["Contacto directo"],
    collectionMethod: "Chamada telefónica",
    evidence: [],
    history: [{ id: "h15", status: "registered", at: "2026-12-07T18:00:00Z", actor: me.name }],
    author: me,
  },
  {
    id: "d-139",
    ref: "PWW-DISC-00139",
    title: "Escola técnica forma electricistas",
    category: "field_intelligence",
    summary:
      "Centro de formação em Luanda com turmas a terminar e procura de estágios profissionais.",
    description: null,
    status: "verified",
    location: { label: "Cazenga, Luanda" },
    observedAt: "2026-11-30T10:00:00Z",
    createdAt: "2026-11-30T15:00:00Z",
    updatedAt: "2026-12-03T08:00:00Z",
    sources: ["Visita ao centro", "Conversa com a direcção"],
    collectionMethod: "Visita presencial",
    evidence: [{ id: "e10", kind: "photo", name: "escola-tecnica.jpg" }],
    history: [
      { id: "h16", status: "registered", at: "2026-11-30T15:00:00Z", actor: mateus.name },
      { id: "h17", status: "verified", at: "2026-12-03T08:00:00Z", actor: equipa.name },
    ],
    author: mateus,
  },
  {
    id: "d-141",
    ref: "PWW-DISC-00141",
    title: "Produção de mandioca acima da procura",
    category: "suppliers_producers",
    summary:
      "Associação de produtores em Malanje com excedente de mandioca e procura de compradores.",
    description: null,
    status: "evidence_provided",
    location: { label: "Malanje" },
    observedAt: "2026-12-08T07:00:00Z",
    createdAt: "2026-12-08T13:00:00Z",
    updatedAt: "2026-12-09T09:00:00Z",
    sources: ["Reunião com a associação"],
    collectionMethod: "Reunião presencial",
    evidence: [{ id: "e11", kind: "photo", name: "mandioca.jpg" }],
    history: [
      { id: "h18", status: "registered", at: "2026-12-08T13:00:00Z", actor: me.name },
      {
        id: "h19",
        status: "evidence_provided",
        at: "2026-12-09T09:00:00Z",
        actor: me.name,
      },
    ],
    author: me,
  },
];

export const findDiscovery = (id: string) => DEMO_DISCOVERIES.find((item) => item.id === id);

export const discoveriesByAuthor = (ref: string) =>
  DEMO_DISCOVERIES.filter((item) => item.author.ref === ref);
