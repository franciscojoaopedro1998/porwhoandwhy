# ADR 0003 — Drizzle ORM 1.0 (rc)

Estado: aceite · Data: 11/12/2026

- `drizzle-orm@rc` e `drizzle-kit@rc` (1.0.0-rc.6 à data), em `packages/db`.
- **Runtime:** driver `bun-sql` (`drizzle-orm/bun-sql`) — nativo do Bun, sem dependências extra (como no Wawera).
- **drizzle-kit:** usa `pg` (+ `@types/pg`) para `generate`/`studio`. `@types/bun` para os tipos do runtime.
- Comandos via `bunx drizzle-kit` (scripts `db:generate`, `db:studio`); migrações aplicadas por
  `bun src/migrate.ts` (migrator `bun-sql`).
- Um schema Postgres por módulo; enums de domínio partilhados com `@pww/shared`.
