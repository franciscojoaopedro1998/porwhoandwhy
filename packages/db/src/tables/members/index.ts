import { MEMBER_ROLES, MEMBER_STATUSES } from "@pww/shared";
import { boolean, index, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { createdAt, deletedAt, pk, timestamps } from "../../columns";
import { membersSchema } from "../../schemas";

/** Identidade digital do membro (secção 9). Ligação ao utilizador de autenticação via `userId`. */
export const members = membersSchema.table(
  "members",
  {
    id: pk(),
    userId: text("user_id"), // id do Better Auth (sprint de autenticação)
    ref: text("ref").notNull(), // PWW-ANG-000128
    slug: text("slug").notNull(), // perfil público: /u/<slug>
    countryCode: text("country_code").notNull().default("ANG"),
    fullName: text("full_name").notNull(),
    publicName: text("public_name"),
    bio: text("bio"),
    province: text("province"),
    photoKey: text("photo_key"), // chave no S3
    photoPublic: boolean("photo_public").notNull().default(false),
    // Perfil público configurável: o membro escolhe o que mostra.
    showFullName: boolean("show_full_name").notNull().default(true),
    showEarnings: boolean("show_earnings").notNull().default(false),
    role: text("role", { enum: MEMBER_ROLES }).notNull().default("member"),
    status: text("status", { enum: MEMBER_STATUSES }).notNull().default("pending"),
    skills: text("skills").array().notNull().default([]),
    // Interesses (categorias e províncias) que personalizam o feed "Para ti".
    interestCategories: text("interest_categories").array().notNull().default([]),
    interestProvinces: text("interest_provinces").array().notNull().default([]),
    ...timestamps(),
    deletedAt: deletedAt(),
  },
  (t) => [
    uniqueIndex("members_ref_uq").on(t.ref),
    uniqueIndex("members_slug_uq").on(t.slug),
    uniqueIndex("members_user_uq").on(t.userId),
    index("members_status_idx").on(t.status),
  ],
);

/**
 * Consentimentos (Termos, Política de Privacidade…): que versão, quando e de onde.
 * Nunca se apaga: é a prova de aceitação. Nova versão de um documento → novo registo.
 */
export const consents = membersSchema.table(
  "consents",
  {
    id: pk(),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id),
    document: text("document", { enum: ["terms", "privacy", "marketing"] }).notNull(),
    version: text("version").notNull(), // ex.: "2026-12-11"
    acceptedAt: timestamp("accepted_at", { withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    ipHash: text("ip_hash"), // hash, nunca o IP em claro
    userAgent: text("user_agent"),
  },
  (t) => [index("consents_member_idx").on(t.memberId, t.document)],
);

/**
 * Pedidos de eliminação de conta: a conta é desactivada logo; a eliminação definitiva corre em `scheduledFor`
 * (30 dias), salvo cancelamento. Registos com obrigação legal (pagamentos) são anonimizados, não apagados.
 */
export const deletionRequests = membersSchema.table(
  "deletion_requests",
  {
    id: pk(),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id),
    reason: text("reason"),
    requestedAt: createdAt(),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }).notNull(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [index("deletion_requests_member_idx").on(t.memberId)],
);
