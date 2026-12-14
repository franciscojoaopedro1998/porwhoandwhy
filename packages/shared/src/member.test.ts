import { expect, test } from "bun:test";
import { formatMemberRef, parseMemberRef } from "./member";

test("formata o identificador de membro", () => {
  expect(formatMemberRef("ANG", 128)).toBe("PWW-ANG-000128");
});

test("lê o identificador de membro", () => {
  expect(parseMemberRef("PWW-ANG-000128")).toEqual({ country: "ANG", sequence: 128 });
  expect(parseMemberRef("PWW-AO-1")).toBeNull();
});

test("recusa país ou sequência inválidos", () => {
  expect(() => formatMemberRef("ao", 1)).toThrow();
  expect(() => formatMemberRef("ANG", 0)).toThrow();
});
