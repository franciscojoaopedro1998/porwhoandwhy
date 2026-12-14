import { Elysia } from "elysia";

export const requestId = new Elysia({ name: "request-id" })
  .derive("global", ({ request }) => ({
    requestId: request.headers.get("x-request-id") ?? Bun.randomUUIDv7(),
  }))
  .onAfterHandle("global", ({ requestId, set }) => {
    set.headers["x-request-id"] = requestId;
  });
