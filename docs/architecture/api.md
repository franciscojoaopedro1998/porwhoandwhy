# API

Elysia 2 (`@rc`) em `apps/api`. Prefixo `/api/v1`. OpenAPI em `/docs`. Guia para novos módulos:
[`apps/api/MODULES.md`](../../apps/api/MODULES.md).

## Estrutura

```
apps/api/src/
├── index.ts          # listen
├── app.ts            # compõe plugins e módulos; exporta `type App` (Eden)
├── libs/             # db (proxy trocável em testes), audit, refs (contadores)
├── plugins/          # error (AppError), request-id, member (contexto do membro)
└── modules/<m>/      # <m>.model · <m>.repo · <m>.service · <m>.controller · index
```

Camadas: controlador (HTTP + validação Zod) → serviço (regras, sem HTTP) → repositório (único que fala com o Drizzle).

## Convenções

- Erros: `{ error: { code, message, details? } }`; `AppError("CODIGO", status, "mensagem pt")`.
- Recursos de outro membro → **404** (não revelar existência).
- Listas por cursor (UUID v7): `?cursor=<id>&limit=20` → `{ data, nextCursor }`.
- Escritas de negócio → `recordAudit`.
- Cabeçalho `x-request-id` em todas as respostas.

## Módulo Discovery

| Método | Rota                          | Descrição                                                     |
| ------ | ----------------------------- | ------------------------------------------------------------- |
| GET    | `/discoveries`                | As minhas descobertas (filtros `status`, `category`, cursor)  |
| GET    | `/discoveries/:id`            | Detalhe (autor ou operações)                                  |
| GET    | `/discoveries/:id/history`    | Histórico de estados                                          |
| POST   | `/discoveries`                | **Quick Capture** — cria rascunho; idempotente por `clientId` |
| PATCH  | `/discoveries/:id`            | Enriquecer (só autor; bloqueado em análise/finalizada)        |
| POST   | `/discoveries/:id/submit`     | Rascunho → registada; atribui `PWW-DISC-xxxxx`                |
| POST   | `/discoveries/:id/transition` | Transições de revisão (só operações)                          |

Pendentes: upload de evidências (URL S3 pré-assinada + registo em `evidence`), pesquisa pública de descobertas
verificadas, autenticação real (ADR 0006).

## Cliente

`@pww/api-client` exporta `createApiClient(baseUrl)` (Eden Treaty) com tipos ponta a ponta a partir de `type App`.
