/** Notificações de demonstração. Em produção: tabela + entrega em tempo real. */
export type NotificationKind = "answer" | "verified" | "mission" | "follow" | "sale";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  who: string;
  what: string;
  at: string;
  /** Descoberta relacionada (para abrir o detalhe). */
  discoveryId?: string;
};

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    kind: "answer",
    who: "Mateus Kiluanji",
    what: "Pescadores artesanais com excedente regular de carapau",
    at: "2026-12-11T09:10:00Z",
    discoveryId: "d-117",
  },
  {
    id: "n2",
    kind: "verified",
    who: "Equipa de verificação",
    what: "Produtores locais de café",
    at: "2026-12-11T07:40:00Z",
    discoveryId: "d-128",
  },
  {
    id: "n3",
    kind: "mission",
    who: "Agro-indústria (demo)",
    what: "Huambo",
    at: "2026-12-10T16:00:00Z",
  },
  {
    id: "n4",
    kind: "follow",
    who: "Rosa Tchilombo",
    what: "",
    at: "2026-12-10T11:20:00Z",
  },
  {
    id: "n5",
    kind: "sale",
    who: "Comprador (demo)",
    what: "Cooperativa de mel com excedente",
    at: "2026-12-09T15:05:00Z",
    discoveryId: "d-109",
  },
];
