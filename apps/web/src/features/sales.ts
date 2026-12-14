import type { FeedItem } from "./feed-data";
import { createLocalStore, useLocalStore } from "./local-store";
import { profiles } from "./profiles";

/**
 * Vendas de dados (modo demonstração, guardadas no browser). Em produção: tabela `sales.orders`, PDF gerado e
 * assinado no servidor, e-mail enviado pela API (SMTP/Resend), código de autenticidade verificável publicamente.
 *
 * Regras:
 * - O vendedor é identificado APENAS pelo Member ID (pseudónimo) + índice de credibilidade: a plataforma conhece a
 *   identidade completa (verificada), o comprador não — evita negócios por fora e fraude contra as duas partes.
 * - Cada documento leva o carimbo da plataforma, um código de autenticidade (SHA-256) e a licença de uso.
 */
export type PaymentMethod = "multicaixa" | "reference" | "card";
export type Review = {
  ratings: { accuracy: number; evidence: number; usefulness: number };
  comment: string;
  at: string;
};

export type Order = {
  id: string; // PWW-VND-2026-000231
  createdAt: string;
  product: "single" | "business";
  method: PaymentMethod;
  price: number; // AOA, IVA incluído
  buyer: { name: string; email: string; organization?: string };
  item: {
    id: string;
    slug: string;
    ref: string;
    title: string;
    kind: FeedItem["kind"];
    category: FeedItem["category"];
    region: string;
  };
  seller: { memberRef: string; credibility: number | null; verifiedSales: number };
  /** SHA-256 (hex) do conteúdo entregue — prova de integridade do documento. */
  authenticity: string;
  deliveredAt: string;
  emailSentAt: string;
  review?: Review;
};

export const VAT_RATE = 0.14; // IVA Angola

const store = createLocalStore<Order[]>("pww-demo-orders-v1", []);
export const useOrders = () => useLocalStore(store);
export const readOrders = store.read;
export const useOrder = (id: string) => useOrders().find((o) => o.id === id) ?? null;
export const orderForItem = (orders: Order[], itemId: string) =>
  orders.find((o) => o.item.id === itemId) ?? null;

export async function sha256(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** "A1B2C3D4E5F6…" → "A1B2-C3D4-E5F6-7890" (código curto para mostrar e verificar). */
export const shortCode = (hash: string) =>
  hash
    .slice(0, 16)
    .toUpperCase()
    .match(/.{1,4}/g)
    ?.join("-") ?? hash;

const nextOrderId = (orders: Order[]) =>
  `PWW-VND-${new Date().getFullYear()}-${String(231 + orders.length).padStart(6, "0")}`;

export async function createOrder(input: {
  item: FeedItem;
  product: Order["product"];
  method: PaymentMethod;
  price: number;
  buyer: Order["buyer"];
  credibility: (memberRef: string) => number | null;
}): Promise<Order> {
  const orders = store.read();
  const id = nextOrderId(orders);
  const createdAt = new Date().toISOString();
  const profile = profiles.find((p) => p.ref === input.item.author.ref);
  const authenticity = await sha256(
    JSON.stringify({
      id,
      createdAt,
      ref: input.item.ref,
      locked: input.item.locked,
      buyer: input.buyer.email,
    }),
  );
  const order: Order = {
    id,
    createdAt,
    product: input.product,
    method: input.method,
    price: input.price,
    buyer: input.buyer,
    item: {
      id: input.item.id,
      slug: input.item.slug,
      ref: input.item.ref,
      title: input.item.title,
      kind: input.item.kind,
      category: input.item.category,
      region: input.item.region,
    },
    seller: {
      memberRef: input.item.author.ref,
      credibility: input.credibility(input.item.author.ref),
      verifiedSales: profile?.stats.sold ?? 0,
    },
    authenticity,
    deliveredAt: createdAt,
    emailSentAt: createdAt,
  };
  store.set((prev) => [order, ...prev]);
  return order;
}

export const reviewOrder = (id: string, review: Omit<Review, "at">) =>
  store.set((prev) =>
    prev.map((o) =>
      o.id === id ? { ...o, review: { ...review, at: new Date().toISOString() } } : o,
    ),
  );

export const resendEmail = (id: string) =>
  store.set((prev) =>
    prev.map((o) => (o.id === id ? { ...o, emailSentAt: new Date().toISOString() } : o)),
  );

export const findOrderByCode = (code: string) => {
  const normalized = code.replace(/-/g, "").toLowerCase();
  return store.read().find((o) => o.authenticity.startsWith(normalized)) ?? null;
};
