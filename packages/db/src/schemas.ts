import { pgSchema } from "drizzle-orm/pg-core";

// Um schema Postgres por módulo. As tabelas vivem em src/tables/<schema>/<tabela>.ts
export const coreSchema = pgSchema("core"); // auditoria, contadores de referências
export const membersSchema = pgSchema("members"); // identidade dos membros (PWW-ANG-000128)
export const discoverySchema = pgSchema("discovery"); // descobertas, evidências, histórico, categorias
// Próximos (por fase): auth (Better Auth), organizations, missions, credentials, payments, ai

export const SCHEMA_NAMES = ["core", "members", "discovery"] as const;
