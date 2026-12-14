/**
 * Dados de demonstração da conta (ganhos do explorador, compras da organização, relatórios entregues).
 * Trocam-se pela API quando existirem os módulos `missions` e `verification` (ADR 0012).
 */

export type PayoutMethod = "multicaixa_express" | "unitel_money" | "bank_transfer";

export type Payout = {
  id: string;
  ref: string;
  mission: string;
  amount: number;
  at: string;
  status: "paid" | "review" | "scheduled";
};

export const DEMO_PAYOUT_PHONE = "923 ••• 418";

export const DEMO_PAYOUTS: Payout[] = [
  {
    id: "p1",
    ref: "PAG·2612·07",
    mission: "Verificar 12 cantinas do Cazenga",
    amount: 36000,
    at: "2026-12-12T15:20:00Z",
    status: "review",
  },
  {
    id: "p2",
    ref: "PAG·2612·03",
    mission: "Registar produtores de tomate na Catumbela",
    amount: 54000,
    at: "2026-12-05T10:00:00Z",
    status: "scheduled",
  },
  {
    id: "p3",
    ref: "PAG·2611·21",
    mission: "Confirmar fornecedores de um armazém em Viana",
    amount: 18000,
    at: "2026-11-28T09:30:00Z",
    status: "paid",
  },
  {
    id: "p4",
    ref: "PAG·2611·09",
    mission: "Fotografar bancas do mercado do Kikolo",
    amount: 24000,
    at: "2026-11-14T16:45:00Z",
    status: "paid",
  },
];

export type Order = {
  id: string;
  ref: string;
  title: string;
  region: string;
  kind: "verification" | "report";
  verified: number;
  total: number;
  amount: number;
  at: string;
  status: "in_progress" | "delivered" | "review";
};

export const DEMO_ORDERS: Order[] = [
  {
    id: "o1",
    ref: "ENC·2612·02",
    title: "Verificação de 40 produtores de tomate",
    region: "Benguela",
    kind: "verification",
    verified: 26,
    total: 40,
    amount: 480000,
    at: "2026-12-02T08:00:00Z",
    status: "in_progress",
  },
  {
    id: "o2",
    ref: "ENC·2611·11",
    title: "Fornecedores locais para uma rede de supermercados",
    region: "Luanda",
    kind: "verification",
    verified: 18,
    total: 18,
    amount: 216000,
    at: "2026-11-11T08:00:00Z",
    status: "delivered",
  },
  {
    id: "o3",
    ref: "ENC·2610·27",
    title: "Relatório: pequenos negócios do Cazenga para microcrédito",
    region: "Luanda",
    kind: "report",
    verified: 30,
    total: 30,
    amount: 350000,
    at: "2026-10-27T08:00:00Z",
    status: "review",
  },
];

export type DeliveredReport = {
  id: string;
  ref: string;
  title: string;
  client: string;
  pages: number;
  at: string;
  sha256: string;
};

export const DEMO_REPORTS: DeliveredReport[] = [
  {
    id: "r1",
    ref: "REL·2611·04",
    title: "Fornecedores verificados de hortícolas, Luanda",
    client: "Rede de supermercados (piloto)",
    pages: 14,
    at: "2026-11-30T12:00:00Z",
    sha256: "9f2c4e1b7a5d3c8e0f6a2b4d1c9e7f3a5b8d0c2e4f6a1b3c5d7e9f0a2b4c6d8e",
  },
  {
    id: "r2",
    ref: "REL·2610·18",
    title: "Cantinas do Cazenga: existência e actividade",
    client: "Microfinanceira (piloto)",
    pages: 22,
    at: "2026-10-18T12:00:00Z",
    sha256: "3b7d9f1a5c2e8b4d6f0a1c3e5b7d9f2a4c6e8b0d1f3a5c7e9b2d4f6a8c0e1b3d",
  },
];
