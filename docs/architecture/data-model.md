# Modelo de dados

Um schema Postgres por módulo (`packages/db/src/schemas.ts`); tabelas em `packages/db/src/tables/<schema>/`.
IDs UUID v7 (`Bun.randomUUIDv7()`), ordenáveis no tempo. Datas `timestamptz`; fuso de negócio `Africa/Luanda`.
Enums de domínio vêm de `@pww/shared` (fonte única para API, web e mobile).

## Schemas actuais

### `core`

- **audit_log** — actor, acção, entidade, antes/depois, requestId. Operações sensíveis.
- **counters** — contadores atómicos para referências legíveis (`member:ANG`, `discovery`).

### `members`

- **members** — `ref` (`PWW-ANG-000128`, único), `userId` (Better Auth), país, nome completo, nome público,
  fotografia (+ flag pública), papel, estado, competências, timestamps, soft delete.

### `discovery`

- **categories** — slug, `active`, ordem. Rótulos vêm do i18n.
- **discoveries** — `ref` (`PWW-DISC-00128`, atribuída ao registar), `clientId` (único por autor — idempotência
  offline), autor, título, categoria, resumo, descrição, estado, localização (rótulo + lat/lng opcionais), data de
  observação, data de submissão, fontes, método de recolha, timestamps, soft delete.
- **evidence** — descoberta, quem carregou, tipo (`photo`, `video`, `document`, `audio`, `note`, `link`), chave S3,
  URL, nota, MIME, tamanho, `sha256`, data de captura.
- **status_history** — de → para, actor, nota (o que foi verificado), data.

## Próximos schemas (por fase)

| Schema          | Conteúdo                                                              | Fase |
| --------------- | --------------------------------------------------------------------- | ---- |
| `auth`          | Better Auth: utilizadores, sessões, contas, verificação               | 1    |
| `organizations` | Organizações, equipas, membros da organização                         | 1    |
| `missions`      | Missões, orçamentos, critérios, candidaturas, atribuições, resultados | 3    |
| `credentials`   | Credenciais de missão temporárias, revogação                          | 5    |
| `payments`      | Registo de pagamentos a participantes                                 | 3    |
| `ai`            | Uso, custos, versões, embeddings                                      | 4    |

## Migrações

Alterar as tabelas → `bun run db:generate` (gera SQL em `packages/db/drizzle`) → `bun run db:migrate`.
O drizzle-kit usa o driver `pg`; a aplicação usa `bun-sql` (ADR 0003).
