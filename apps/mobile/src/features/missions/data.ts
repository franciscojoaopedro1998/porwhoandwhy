import type { DiscoveryCategory } from "@pww/shared";

/** Missões de demonstração (offline). Valores em kwanzas (AOA). */
export type Mission = {
  id: string;
  ref: string;
  title: string;
  summary: string;
  organization: string;
  category: DiscoveryCategory;
  region: string;
  deadline: string;
  budget: number;
  slots: { taken: number; total: number };
  fieldwork: boolean;
  requirements: string[];
  evidence: string[];
};

export const DEMO_MISSIONS: Mission[] = [
  {
    id: "m-1",
    ref: "PWW-MISS-00021",
    title: "Inquérito de preços em mercados informais",
    summary:
      "Recolher preços de oito produtos essenciais em três mercados de Luanda, durante uma semana.",
    organization: "Observatório de Preços (demo)",
    category: "market_research",
    region: "Luanda",
    deadline: "2026-12-28T23:59:00Z",
    budget: 145_000,
    slots: { taken: 7, total: 10 },
    fieldwork: true,
    requirements: [
      "Residir em Luanda",
      "Disponibilidade em horário de manhã",
      "Registo fotográfico dos postos",
    ],
    evidence: ["Tabela de preços por dia", "Fotos dos postos", "Notas de observação"],
  },
  {
    id: "m-2",
    ref: "PWW-MISS-00024",
    title: "Mapeamento de produtores em Malanje",
    summary:
      "Visitar cooperativas agrícolas e registar produção, contactos e capacidade de escoamento.",
    organization: "AgroLink Angola (demo)",
    category: "mapping_inventory",
    region: "Malanje",
    deadline: "2027-01-12T23:59:00Z",
    budget: 210_000,
    slots: { taken: 3, total: 6 },
    fieldwork: true,
    requirements: [
      "Experiência em entrevistas de campo",
      "Mobilidade própria na província",
      "Português e kimbundu (preferencial)",
    ],
    evidence: ["Ficha por produtor", "Fotografias", "Localização GPS"],
  },
  {
    id: "m-3",
    ref: "PWW-MISS-00026",
    title: "Verificação remota de fornecedores",
    summary: "Confirmar por telefone a existência e capacidade de sete fornecedores industriais.",
    organization: "Rede de Compras (demo)",
    category: "suppliers_producers",
    region: "Nacional",
    deadline: "2026-12-20T23:59:00Z",
    budget: 90_000,
    slots: { taken: 4, total: 8 },
    fieldwork: false,
    requirements: ["Boa comunicação telefónica", "Registo rigoroso de chamadas"],
    evidence: ["Resumo por fornecedor", "Registo de chamadas"],
  },
  {
    id: "m-4",
    ref: "PWW-MISS-00029",
    title: "Entrevistas a cooperativas de café",
    summary: "Recolher testemunhos sobre produção, preços e acesso a compradores no Cuanza Sul.",
    organization: "Observatório Agrícola (demo)",
    category: "social_research",
    region: "Cuanza Sul",
    deadline: "2027-01-20T23:59:00Z",
    budget: 260_000,
    slots: { taken: 2, total: 4 },
    fieldwork: true,
    requirements: ["Experiência em investigação qualitativa", "Disponibilidade para duas visitas"],
    evidence: ["Transcrições anonimizadas", "Fotografias", "Consentimento assinado"],
  },
  {
    id: "m-5",
    ref: "PWW-MISS-00031",
    title: "Levantamento de recursos hídricos",
    summary: "Identificar pontos de água e necessidades de manutenção em comunidades do Namibe.",
    organization: "Água para Todos (demo)",
    category: "resources_discovery",
    region: "Namibe",
    deadline: "2027-02-02T23:59:00Z",
    budget: 180_000,
    slots: { taken: 1, total: 5 },
    fieldwork: true,
    requirements: ["Disponibilidade para deslocação", "Registo de coordenadas"],
    evidence: ["Ficha por ponto de água", "Coordenadas GPS", "Fotografias"],
  },
];

export const findMission = (id: string) => DEMO_MISSIONS.find((mission) => mission.id === id);
