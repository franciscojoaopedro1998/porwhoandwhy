import { DISCOVERY_CATEGORIES, DISCOVERY_STATUSES, EVIDENCE_KINDS } from "@pww/shared";
import {
  bigint,
  boolean,
  doublePrecision,
  index,
  integer,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createdAt, deletedAt, pk, timestamps } from "../../columns";
import { discoverySchema } from "../../schemas";
import { members } from "../members";

/** Categorias configuráveis: o produto não precisa de ter todos os sectores activos no dia 1. */
export const categories = discoverySchema.table("categories", {
  slug: text("slug", { enum: DISCOVERY_CATEGORIES }).primaryKey(), // rótulos vêm do i18n
  active: boolean("active").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** Descoberta — primeiro módulo de dados (Quick Capture: capturar → enriquecer → validar). */
export const discoveries = discoverySchema.table(
  "discoveries",
  {
    id: pk(),
    ref: text("ref"), // PWW-DISC-00128, atribuída ao registar (rascunhos não têm)
    slug: text("slug"), // URL pública /d/<slug>, atribuída ao registar (título + número da referência)
    province: text("province"), // normalizada a partir da localização (páginas por região)
    price: integer("price"), // AOA para desbloquear os dados completos (null = ainda não comercializada)
    clientId: uuid("client_id").notNull(), // gerado no dispositivo: sincronização offline idempotente
    authorId: uuid("author_id")
      .notNull()
      .references(() => members.id),
    title: text("title").notNull(),
    category: text("category", { enum: DISCOVERY_CATEGORIES }),
    summary: text("summary"),
    description: text("description"),
    status: text("status", { enum: DISCOVERY_STATUSES }).notNull().default("draft"),
    locationLabel: text("location_label"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    observedAt: timestamp("observed_at", { withTimezone: true }),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    sources: text("sources").array().notNull().default([]),
    collectionMethod: text("collection_method"),
    ...timestamps(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex("discoveries_ref_uq").on(t.ref),
    uniqueIndex("discoveries_slug_uq").on(t.slug),
    index("discoveries_province_idx").on(t.province),
    uniqueIndex("discoveries_author_client_uq").on(t.authorId, t.clientId),
    index("discoveries_status_idx").on(t.status),
    index("discoveries_category_idx").on(t.category),
  ],
);

/** Evidências (Proof of Discovery). Os ficheiros vivem no S3; aqui só metadados. */
export const evidence = discoverySchema.table(
  "evidence",
  {
    id: pk(),
    discoveryId: uuid("discovery_id")
      .notNull()
      .references(() => discoveries.id, { onDelete: "cascade" }),
    uploadedBy: uuid("uploaded_by")
      .notNull()
      .references(() => members.id),
    kind: text("kind", { enum: EVIDENCE_KINDS }).notNull(),
    storageKey: text("storage_key"), // null para notas e links
    url: text("url"),
    note: text("note"),
    mimeType: text("mime_type"),
    sizeBytes: bigint("size_bytes", { mode: "number" }),
    sha256: text("sha256"), // integridade / detecção de duplicados
    capturedAt: timestamp("captured_at", { withTimezone: true }),
    createdAt: createdAt(),
    deletedAt: deletedAt(),
  },
  (t) => [index("evidence_discovery_idx").on(t.discoveryId)],
);

/** Histórico de validação: o que mudou, por quem e quando (secção 11). */
export const statusHistory = discoverySchema.table(
  "status_history",
  {
    id: pk(),
    discoveryId: uuid("discovery_id")
      .notNull()
      .references(() => discoveries.id, { onDelete: "cascade" }),
    fromStatus: text("from_status", { enum: DISCOVERY_STATUSES }),
    toStatus: text("to_status", { enum: DISCOVERY_STATUSES }).notNull(),
    actorId: uuid("actor_id").references(() => members.id),
    note: text("note"), // ex.: o que foi efectivamente verificado
    createdAt: createdAt(),
  },
  (t) => [index("status_history_discovery_idx").on(t.discoveryId)],
);
