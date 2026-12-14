import type { DiscoveryCategory } from "./discovery";

/**
 * Slug para URLs públicas: sem acentos, minúsculas, hífens. "Produtores de Café & Mel" → "produtores-de-cafe-e-mel".
 * Estável: o mesmo texto gera sempre o mesmo slug (importante para SEO e links partilhados).
 */
export function slugify(input: string, max = 80): string {
  return input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/&/g, " e ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/, "");
}

export const isSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

/**
 * Slug de uma descoberta/relatório: título + número da referência (garante unicidade mesmo com títulos iguais).
 * "Pescadores artesanais…" + "PWW-DISC-00117" → "pescadores-artesanais-…-00117".
 */
export function publicationSlug(title: string, ref: string): string {
  const number = /(\d+)$/.exec(ref)?.[1];
  const base = slugify(title, 70);
  return number ? `${base}-${number}` : base;
}

/** Slug de perfil: nome público. Colisões resolvem-se com sufixo numérico na criação ("ana-lutonda-2"). */
export const memberSlug = (name: string) => slugify(name.replace(/\(.*?\)/g, ""), 40);

/** Slugs (pt, canónicos) das categorias — usados nas páginas programáticas /explore/<slug>. */
export const CATEGORY_SLUGS: Record<DiscoveryCategory, string> = {
  market_research: "pesquisa-de-mercado",
  business_opportunities: "oportunidades-de-negocio",
  qualified_leads: "contactos-qualificados",
  suppliers_producers: "fornecedores-e-produtores",
  mapping_inventory: "mapeamentos-e-inventarios",
  resources_discovery: "descoberta-de-recursos",
  social_research: "investigacao-social",
  field_intelligence: "informacao-de-terreno",
  investment_opportunities: "oportunidades-de-investimento",
  problems_needs: "problemas-e-necessidades",
  tourism_hospitality: "turismo-e-hospitalidade",
  innovation_technology: "inovacao-e-tecnologia",
};

export const categoryFromSlug = (slug: string): DiscoveryCategory | undefined =>
  (Object.entries(CATEGORY_SLUGS) as [DiscoveryCategory, string][]).find(
    ([, s]) => s === slug,
  )?.[0];

/**
 * Províncias de Angola (divisão político-administrativa de 2024, 21 províncias — confirmar antes de produção).
 * Usadas nas páginas programáticas por região e para normalizar a localização das descobertas.
 */
export const ANGOLA_PROVINCES = [
  "Bengo",
  "Benguela",
  "Bié",
  "Cabinda",
  "Cuando",
  "Cubango",
  "Cuanza Norte",
  "Cuanza Sul",
  "Cunene",
  "Huambo",
  "Huíla",
  "Icolo e Bengo",
  "Luanda",
  "Lunda Norte",
  "Lunda Sul",
  "Malanje",
  "Moxico",
  "Moxico Leste",
  "Namibe",
  "Uíge",
  "Zaire",
] as const;
export type Province = (typeof ANGOLA_PROVINCES)[number];

export const provinceSlug = (province: Province) => slugify(province);
export const provinceFromSlug = (slug: string): Province | undefined =>
  ANGOLA_PROVINCES.find((p) => slugify(p) === slug);

/** "Baía Farta, Benguela" → "Benguela" (a província é o último segmento reconhecido). */
export function provinceOf(location: string): Province | undefined {
  const parts = location.split(",").map((p) => slugify(p));
  for (const part of parts.reverse()) {
    const found = provinceFromSlug(part);
    if (found) return found;
  }
  return undefined;
}
