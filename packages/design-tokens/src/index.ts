/**
 * Design System v1.0 — POR WHO? & WHY?
 * Direcção: Hybrid (editorial na identidade, inteligência nos dashboards) · Light theme · Field-first.
 * Fonte única de verdade para web (via tokens.css) e mobile (importado em TS).
 */

export const palette = {
  obsidian: "#101010", // marca, títulos, superfícies escuras
  white: "#FFFFFF", // fundo principal e contraste
  teal: "#00C7B7", // Discovery Teal: acções, descoberta, estados activos — usar com moderação
  graphite: "#252525", // painéis e superfícies secundárias escuras
  softGrey: "#F4F5F5", // fundos de conteúdo
  mutedGrey: "#858B8B", // texto secundário e metadados
} as const;

/** Tokens semânticos (tema claro, o tema por defeito). */
export const colors = {
  background: palette.white,
  surface: palette.softGrey,
  foreground: palette.obsidian,
  mutedForeground: palette.mutedGrey,
  primary: palette.obsidian,
  primaryForeground: palette.white,
  accent: palette.teal,
  accentForeground: palette.obsidian,
  border: "#E4E6E6",
  // Estados de descoberta (rótulo sempre acompanhado de texto; a cor nunca é o único sinal)
  status: {
    draft: palette.mutedGrey,
    registered: palette.graphite,
    evidence_provided: "#3A7BD5",
    under_review: "#C98A00",
    verified: "#00A396", // teal escurecido para contraste AA em texto
    buyer_confirmed: "#00897D",
    needs_update: "#D9480F",
    rejected: "#C92A2A",
  },
} as const;

/** Tema escuro (activo por escolha do utilizador; o padrão do produto continua a ser o claro). */
export const darkColors = {
  background: palette.obsidian,
  surface: "#1A1A1A",
  card: "#171717",
  foreground: "#F4F5F5",
  mutedForeground: "#9AA0A0",
  primary: "#F4F5F5",
  primaryForeground: palette.obsidian,
  accent: palette.teal,
  accentForeground: palette.obsidian,
  tealInk: "#2FD8C9",
  border: "#2A2A2A",
} as const;

/** Superfícies "tinta": escuras nos dois temas (cartão de membro, secção IA, rodapé). */
export const ink = { light: palette.obsidian, dark: "#161616", foreground: palette.white } as const;

export const fonts = {
  heading: "Manrope", // alternativa: Geist
  body: "Inter",
  mono: "JetBrains Mono", // IDs (PWW-ANG-000128) e dados
} as const;

/** Espaçamento base de 4 px. */
export const space = (n: number) => n * 4;

export const radius = { sm: 8, md: 10, card: 12, lg: 14, pill: 999 } as const;

export const sizes = {
  buttonMinHeight: 44, // alvo de toque mínimo
  inputHeight: 48, // 48–52 px
  borderWidth: 1,
} as const;

export const motion = { fast: 120, base: 200 } as const; // animações curtas e funcionais

export * from "./logo";
