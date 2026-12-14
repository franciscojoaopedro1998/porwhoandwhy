import { expect, test } from "bun:test";
import { app } from "./app";

test("GET /api/v1/health", async () => {
  const res = await app.handle(new Request("http://localhost/api/v1/health"));
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ status: "ok" });
});

test("descobertas exigem membro autenticado", async () => {
  const res = await app.handle(new Request("http://localhost/api/v1/discoveries"));
  expect(res.status).toBe(401);
});
