# Arquitectura — visão geral

Monorepo TypeScript com **Bun workspaces**. Dois produtos (web e mobile), uma identidade, uma plataforma.
Arquitectura baseada no Wawera CRM (vertical slices na API, um schema Postgres por módulo, Paraglide, Biome).

```
por-who-why/
├── apps/
│   ├── api/            # Bun + Elysia 2 (rc) — REST /api/v1, OpenAPI em /docs          :3000
│   ├── web/            # TanStack Start + Paraglide + shadcn/ui — app de membros/org/ops :5173
│   ├── landing/        # TanStack Start (prerender) — site institucional pt/en          :5174
│   └── mobile/         # Expo (React Native) + Expo Router — Field-first
├── packages/
│   ├── config/         # tsconfig base
│   ├── shared/         # tipos, validadores Zod, regras de negócio, env (usado por todos)
│   ├── design-tokens/  # paleta, tipografia, espaçamento (web + mobile)
│   ├── db/             # Drizzle: schemas, tabelas, migrações, seed
│   └── api-client/     # cliente Eden Treaty tipado (web + mobile)
├── infrastructure/     # docker-compose (Postgres, Redis, silo S3, Mailpit), nginx, deployment
├── docs/               # produto, design, arquitectura, decisões (ADR)
├── Dockerfile          # API compilada + job de migrações
└── biome.json · bunfig.toml · package.json
```

O documento-base propunha também `packages/shared-types`, `validators` e `business-logic`: estão **unidos em
`@pww/shared`** (como no Wawera) até haver razão para separar. `packages/i18n` não existe ainda: cada app web tem as
suas mensagens Paraglide; ver [i18n.md](i18n.md). `apps/admin` só nasce se a área de operações o justificar.

## Stack

| Camada                     | Tecnologia                                                                       |
| -------------------------- | -------------------------------------------------------------------------------- |
| Runtime / pacotes / testes | **Bun** (`bun`, `bunx` — nunca npm/npx)                                          |
| Web e landing              | React 19 · TanStack Start · TanStack Router/Query/Form · Tailwind v4 · shadcn/ui |
| Mobile                     | React Native · Expo · Expo Router                                                |
| API                        | Elysia 2 (`@rc`) · `@elysia/cors` · `@elysia/openapi`                            |
| Validação                  | Zod 4 (Standard Schema no Elysia; partilhado com web/mobile)                     |
| Base de dados              | PostgreSQL 17 · Drizzle ORM 1.0 (`@rc`, driver `bun-sql`)                        |
| Cache/filas                | Redis, quando necessário                                                         |
| Storage                    | S3-compatível (silo em dev)                                                      |
| i18n                       | Paraglide JS (pt base, en)                                                       |
| Qualidade                  | Biome · `tsc` · `bun test` · GitHub Actions                                      |
| Deploy                     | Docker · Nginx · CI/CD                                                           |

## Comandos

```bash
bun install
cp .env.example .env
bun run infra:up && bun run db:generate && bun run db:migrate && bun run db:seed
bun run dev            # api + web
bun run dev:mobile     # Expo
bun run --filter @pww/landing dev
bun run lint && bun run typecheck && bun run test
```

Pacotes nativos do mobile: `cd apps/mobile && bunx expo install <pacote>` (resolve versões compatíveis com o SDK).

## Princípios

- Partilhar tokens, tipos, validações e regras — não componentes visuais entre React e React Native.
- Modular: não introduzir serviços (Redis, filas, IA) antes de serem necessários.
- Segurança desde o início: dados públicos vs privados, auditoria, evidências em bucket privado.
