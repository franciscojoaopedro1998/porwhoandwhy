import { Elysia } from "elysia";

export const healthController = new Elysia({ name: "health" })
  .get("/health", () => ({ status: "ok" as const }))
  // TODO: verificar Postgres (e Redis/S3 quando entrarem)
  .get("/ready", () => ({ status: "ready" as const }));
