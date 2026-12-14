# ADR 0004 — Web em TanStack Start + Paraglide + shadcn/ui

Estado: aceite · Data: 11/12/2026

- Gerado com `bunx @tanstack/cli@latest create` (React, Vite, Biome) com os add-ons `paraglide`, `shadcn`,
  `tanstack-query` e `form`. Depois ajustado ao monorepo (Biome na raiz, nome `@pww/web`, porta 5173).
- **i18n:** guia oficial do TanStack Router (https://tanstack.com/router/latest/docs/guide/internationalization-i18n):
  `rewrite` no router com `deLocalizeUrl`/`localizeUrl` e `paraglideMiddleware` em `src/server.ts`. `pt` é a base
  sem prefixo; `en` em `/en/...`. Ver `docs/architecture/i18n.md`.
- **UI:** shadcn/ui sobre Tailwind v4, com os tokens da marca em `src/styles.css` (o `shadcn init` sobrescreve-os: ao
  correr de novo, repor). Alias `#/*` (gerado pelo CLI) e `@/*`.
- Typecheck: `bun scripts/i18n.ts && tsc --noEmit` (gera o Paraglide sem arrancar o Vite).
