import { createLocalStore, useLocalStore } from "./local-store";

/** Notificações (demonstração). Em produção: tabela de notificações + entrega em tempo real (WebSocket/SSE). */
export type NotificationKind = "answer" | "verified" | "mission" | "follow" | "sale";
export type AppNotification = {
  id: string;
  kind: NotificationKind;
  /** Chave de mensagem + parâmetros (texto traduzido no ecrã). */
  who: string;
  what: string;
  to: string;
  params?: Record<string, string>;
  at: string;
};

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    kind: "answer",
    who: "Mateus Kiluanji",
    what: "Pescadores artesanais com excedente regular de carapau",
    to: "/d/pescadores-artesanais-com-excedente-regular-de-carapau-00117",
    at: "2026-12-11T09:10:00Z",
  },
  {
    id: "n2",
    kind: "verified",
    who: "Equipa de verificação",
    what: "Produtores locais de café",
    to: "/discoveries/d-128",
    at: "2026-12-11T07:40:00Z",
  },
  {
    id: "n3",
    kind: "mission",
    who: "Agro-indústria (demo)",
    what: "Huambo",
    to: "/missions",
    at: "2026-12-10T16:00:00Z",
  },
  {
    id: "n4",
    kind: "follow",
    who: "Rosa Tchilombo",
    what: "",
    to: "/u/rosa-tchilombo",
    at: "2026-12-10T11:30:00Z",
  },
  {
    id: "n5",
    kind: "sale",
    who: "",
    what: "Produtores locais de café",
    to: "/dashboard",
    at: "2026-12-09T15:00:00Z",
  },
];

const read = createLocalStore<string[]>("pww-demo-notifications-read-v1", []);
export const useReadNotifications = () => useLocalStore(read);
export const markRead = (id: string) =>
  read.set((prev) => (prev.includes(id) ? prev : [...prev, id]));
export const markAllRead = () => read.set(NOTIFICATIONS.map((n) => n.id));
