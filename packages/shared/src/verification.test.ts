import { expect, test } from "bun:test";
import { EntityCaptureDraft, EntityCaptureRegister, entityCaptureGaps } from "./verification";

const base = {
  clientId: "0193c1a2-7c1e-7000-8000-000000000001",
  name: "Dona Teresa",
  observedAt: "2026-12-14T10:00:00Z",
};
const photo = {
  clientId: "0193c1a2-7c1e-7000-8000-000000000002",
  kind: "photo",
  sha256: "a".repeat(64),
  capturedAt: "2026-12-14T10:01:00Z",
};

test("rascunho aceita só o nome", () => {
  expect(EntityCaptureDraft.safeParse(base).success).toBe(true);
});

test("registar exige consentimento do titular", () => {
  const input = {
    ...base,
    kind: "producer",
    category: "farming",
    activity: "Tomate, 2 hectares",
    location: { label: "Catumbela, Benguela" },
    evidence: [photo],
  };
  expect(EntityCaptureRegister.safeParse(input).success).toBe(false);
  const ok = { ...input, consent: { given: true, at: "2026-12-14T10:02:00Z" } };
  expect(EntityCaptureRegister.safeParse(ok).success).toBe(true);
});

test("evidência sem sha256 válido é recusada", () => {
  const r = EntityCaptureDraft.safeParse({ ...base, evidence: [{ ...photo, sha256: "xyz" }] });
  expect(r.success).toBe(false);
});

test("lista o que falta para registar", () => {
  expect(entityCaptureGaps({ evidenceCount: 0, consent: false })).toEqual([
    "kind",
    "activity",
    "location",
    "evidence",
    "consent",
  ]);
  expect(
    entityCaptureGaps({
      kind: "business",
      category: "shop",
      activity: "Cantina",
      location: { label: "Cazenga" },
      evidenceCount: 1,
      consent: true,
    }),
  ).toEqual([]);
});

test("categoria tem de pertencer ao tipo", () => {
  const input = {
    ...base,
    kind: "producer",
    category: "shop",
    activity: "Tomate",
    location: { label: "Catumbela" },
    evidence: [photo],
    consent: { given: true, at: "2026-12-14T10:02:00Z" },
  };
  expect(EntityCaptureRegister.safeParse(input).success).toBe(false);
  expect(EntityCaptureRegister.safeParse({ ...input, category: "farming" }).success).toBe(true);
  expect(
    entityCaptureGaps({
      kind: "producer",
      category: "shop",
      name: "Sr. António",
      activity: "Tomate",
      location: { label: "Catumbela" },
      evidenceCount: 1,
      consent: true,
    }),
  ).toEqual(["category"]);
});

test("nome curto aparece no que falta", () => {
  expect(
    entityCaptureGaps({
      kind: "business",
      category: "shop",
      name: "A",
      activity: "Cantina",
      location: { label: "Cazenga" },
      evidenceCount: 1,
      consent: true,
    }),
  ).toEqual(["name"]);
});

test("detalhes e testemunhas no rascunho", () => {
  const r = EntityCaptureDraft.safeParse({
    ...base,
    details: {
      products: ["Tomate"],
      season: [6, 7],
      payments: ["unitel_money"],
      needs: ["transport"],
    },
    witnesses: [{ name: "Sr. Domingos", relation: "neighbour" }],
  });
  expect(r.success).toBe(true);
  const bad = EntityCaptureDraft.safeParse({ ...base, details: { season: [13] } });
  expect(bad.success).toBe(false);
});
