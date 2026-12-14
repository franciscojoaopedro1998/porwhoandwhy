/** Escrita oficial da marca. Não alterar para "PORQUÊ", "POR WHO" ou outras variantes. */
export const BRAND_NAME = "POR WHO? & WHY?";
export const BRAND_TAGLINE = "Discover. Investigate. Create Value.";
export const BRAND_SUPPORTING = "Discover what matters. Create what counts.";
export const BRAND_CATEGORY = "Discovery Intelligence Network";

export const LOCALES = ["pt", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const BASE_LOCALE: Locale = "pt";

export const BUSINESS_TZ = "Africa/Luanda";

/** Ciclo de valor: Descobrir → Apresentar → Conectar → Concretizar → Crescer. */
export const VALUE_CYCLE = ["discover", "present", "connect", "deliver", "grow"] as const;
