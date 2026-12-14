# POR WHO? & WHY?

**Discover. Investigate. Create Value.** — Discovery Intelligence Network · Global vision · Angola origin.

Rede de pessoas que descobrem, investigam, documentam e transformam oportunidades em valor.
Documentação completa em [`docs/`](docs/README.md).

## Monorepo

| Caminho                  | O quê                                                                               | Porta |
| ------------------------ | ----------------------------------------------------------------------------------- | ----- |
| `apps/api`               | API — Bun + Elysia 2 (rc) + Drizzle. OpenAPI em `/docs`                             | 3000  |
| `apps/web`               | App web (membros, organizações, operações) — TanStack Start + Paraglide + shadcn/ui | 5173  |
| `apps/landing`           | Site institucional — TanStack Start (prerender) + Motion + GSAP                     | 5174  |
| `apps/mobile`            | App mobile Field-first — Expo (React Native)                                        | Expo  |
| `packages/shared`        | Tipos, validadores Zod, regras (estados, Member ID)                                 | —     |
| `packages/design-tokens` | Design System v1.0 (web + mobile)                                                   | —     |
| `packages/db`            | Drizzle: schemas, tabelas, migrações, seed                                          | —     |
| `packages/api-client`    | Cliente tipado (Eden Treaty)                                                        | —     |
| `packages/config`        | tsconfig base                                                                       | —     |
| `infrastructure/`        | Docker Compose (Postgres, Redis, silo S3, Mailpit), Nginx, deployment               | —     |

## Começar

Requisitos: **Bun** (só `bun`/`bunx` — nunca npm/npx) e Docker.

```bash
bun install
cp .env.example .env
bun run infra:up          # Postgres, Redis, silo (S3), Mailpit
bun run db:generate       # gera a migração inicial a partir do schema
bun run db:migrate
bun run db:seed           # categorias + membro de demonstração
bun run dev               # api (:3000) + web (:5173)
bun run --filter @pww/landing dev   # landing (:5174)
bun run dev:mobile        # Expo
```

Instalar pacotes: `cd <app|package> && bun add <pacote>`. No mobile: `bunx expo install <pacote>`.

## Qualidade

```bash
bun run lint        # Biome
bun run typecheck   # tsc em todos os workspaces
bun run test        # bun test
```
