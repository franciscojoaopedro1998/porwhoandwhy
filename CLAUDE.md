# POR WHO? & WHY? — instruções para o agente

Fonte de verdade do produto: `docs/` (índice em @docs/README.md). Original das conversas de definição em
`docs/product/documento-base-original.md`. Decisões em `docs/decisions/` prevalecem sobre o resto.
Se algo não estiver definido, pergunta antes de inventar.

**Direcção actual:** `docs/decisions/0012-ponte-de-confianca.md` (rede de verificação no terreno; fichas verificadas de
produtores e negócios primeiro, missões só de verificação de entidades; feed social, paywall, grupos e IA congelados) com base em `docs/research/2026-12-angola-bairro.md`.
Alargado pelo `docs/decisions/0013-formularios-pagos.md` (formulários pagos com dinheiro cativo na plataforma)
e pelo `docs/decisions/0014-missoes-das-empresas.md` (empresas criam missões pagas; uma correspondência por vaga).
Não evoluir funcionalidades congeladas sem novo ADR.

## Regras

- **Só `bun` e `bunx`.** Nunca npm, npx, yarn ou pnpm (nem em docs/scripts). Mobile: `bunx expo install`.
- **Marca:** escrever sempre `POR WHO? & WHY?` (constante `BRAND_NAME`). Nunca "PORQUÊ" ou "POR WHO".
- **Regras inegociáveis** em `docs/product/regras.md` (não é marketplace de freelancers, nem rede social, nem portal
  de notícias; IA nunca inventa descobertas; não misturar com Yennda/Mona).
- **Sem Turborepo:** Bun workspaces (`bun run --filter`). Pacotes `@pww/*`.
- **API:** Elysia 2 (`@rc`, plugins `@elysia/*@rc`), vertical slice `modules/<m>/<m>.{model,repo,service,controller}.ts`.
  Guia: `apps/api/MODULES.md`. Macros usam `derive` (não `resolve`).
- **Validação:** Zod em `@pww/shared`, partilhado por API, web e mobile. Estados e transições de descoberta só via
  `DISCOVERY_TRANSITIONS`/`canTransition`.
- **BD:** Drizzle 1.0 rc, driver `bun-sql`; um schema Postgres por módulo em `packages/db/src/tables/<schema>/`.
- **i18n:** Paraglide, `pt` (base, sem prefixo) e `en` (`/en/...`). Nenhum texto fixo em componentes: `m.chave()`.
  Mensagens em `apps/<app>/messages/{pt,en}.json`.
- **Design:** tokens em `packages/design-tokens` (espelhados em `apps/*/src/styles.css` e
  `apps/mobile/src/constants/theme.ts`). Light theme, Hybrid, Field-first, Quick Capture. Teal com moderação.
- **Landing** (`apps/landing`) separada da app; animações com Motion + GSAP, respeitando `prefers-reduced-motion`.
- **Mobile:** ler `apps/mobile/AGENTS.md` (Expo muda a cada SDK — consultar a doc versionada).
- **Web:** modo demonstração (`VITE_DEMO_MODE`, ligado por defeito) com dados em `apps/web/src/features/demo-data.ts`; a troca para a API real faz-se só em `features/api.ts`. Tema claro/escuro/sistema em `src/lib/theme.tsx`.
- **Auth temporária:** `X-Member-Id` só em dev (ADR 0006) até ao Better Auth.

## Verificação

`bun run lint && bun run typecheck && bun run test` na raiz antes de dar uma tarefa por concluída.
