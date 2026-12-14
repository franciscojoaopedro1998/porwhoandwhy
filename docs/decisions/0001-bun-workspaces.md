# ADR 0001 — Bun e bunx apenas; Bun workspaces sem Turborepo

Estado: aceite · Data: 11/12/2026

- **Só `bun` e `bunx`.** Instalar (`bun add`), correr scripts (`bun run`), CLIs (`bunx`), consultar versões
  (`bun info`). Nada de npm, npx, yarn ou pnpm — nem em scripts, docs ou CI. No Expo: `bunx expo install`.
- **Bun workspaces** (`apps/*`, `packages/*`) com `bun run --filter`. O documento-base propunha Turborepo; seguimos o
  Wawera CRM e removemo-lo para reduzir dependências. Reavaliar se o tempo de CI ou o cache de builds o justificarem.
- `bunfig.toml` com `linker = "hoisted"`: o Metro (Expo) precisa de `node_modules` hoisted num monorepo.
- Bun carrega o `.env` automaticamente e executa TypeScript directamente: **não** usamos `dotenv` nem `tsx`.
- Escopo dos pacotes: `@pww/*`.
