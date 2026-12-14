import { cors } from "@elysia/cors";
import { openapi } from "@elysia/openapi";
import { Elysia } from "elysia";
import { discoveriesController } from "./modules/discoveries";
import { formsController } from "./modules/forms";
import { healthController } from "./modules/health";
import { errorHandler } from "./plugins/error";
import { requestId } from "./plugins/request-id";

export const app = new Elysia()
  .use(requestId)
  .use(errorHandler)
  .use(
    cors({
      origin: process.env.APP_URL ?? "http://localhost:5173",
      credentials: true,
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key", "X-Member-Id"],
    }),
  )
  .use(
    openapi({
      path: "/docs",
      documentation: { info: { title: "POR WHO? & WHY? API", version: "0.0.0" } },
    }),
  )
  .group("/api/v1", (api) =>
    api.use(healthController).use(discoveriesController).use(formsController),
  );

export type App = typeof app;
