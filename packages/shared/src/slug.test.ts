import { expect, test } from "bun:test";
import {
  categoryFromSlug,
  isSlug,
  memberSlug,
  provinceFromSlug,
  provinceOf,
  publicationSlug,
  slugify,
} from "./slug";

test("slugify remove acentos e símbolos", () => {
  expect(slugify("Produtores de Café & Mel — Huíla!")).toBe("produtores-de-cafe-e-mel-huila");
  expect(isSlug(slugify("  Áreas   de  Pesquisa  "))).toBe(true);
});

test("slug de publicação inclui o número da referência", () => {
  expect(publicationSlug("Pescadores artesanais", "PWW-DISC-00117")).toBe(
    "pescadores-artesanais-00117",
  );
});

test("slug de membro ignora parênteses", () => {
  expect(memberSlug("Associação Empresarial (demo)")).toBe("associacao-empresarial");
});

test("províncias e categorias por slug", () => {
  expect(provinceFromSlug("cuanza-sul")).toBe("Cuanza Sul");
  expect(provinceOf("Baía Farta, Benguela")).toBe("Benguela");
  expect(provinceOf("Lubango, Huíla")).toBe("Huíla");
  expect(categoryFromSlug("fornecedores-e-produtores")).toBe("suppliers_producers");
});
