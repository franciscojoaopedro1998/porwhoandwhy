import { expect, test } from "bun:test";
import { canTransition, DiscoveryQuickCapture, formatDiscoveryRef } from "./discovery";

test("rascunho só pode passar a registada", () => {
  expect(canTransition("draft", "registered")).toBe(true);
  expect(canTransition("draft", "verified")).toBe(false);
});

test("estados finais não transitam", () => {
  expect(canTransition("rejected", "registered")).toBe(false);
  expect(canTransition("buyer_confirmed", "needs_update")).toBe(false);
});

test("quick capture aceita só título + clientId", () => {
  const r = DiscoveryQuickCapture.safeParse({
    clientId: "0193c1a2-7c1e-7000-8000-000000000001",
    title: "Produtores locais de café",
  });
  expect(r.success).toBe(true);
});

test("referência de descoberta", () => {
  expect(formatDiscoveryRef(128)).toBe("PWW-DISC-00128");
});
