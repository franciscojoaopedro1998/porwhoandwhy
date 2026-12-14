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

test("gerar formulário com IA exige membro autenticado", async () => {
  const res = await app.handle(
    new Request("http://localhost/api/v1/forms/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Onde as pessoas do bairro compram comida?" }),
    }),
  );
  expect(res.status).toBe(401);
});
