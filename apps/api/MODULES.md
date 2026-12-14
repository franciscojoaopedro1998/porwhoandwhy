# Como criar um módulo da API

Cada módulo é uma fatia vertical em `src/modules/<m>/`: `<m>.model.ts` (Zod), `<m>.repo.ts` (Drizzle),
`<m>.service.ts` (regras), `<m>.controller.ts` (HTTP) e `index.ts` (exporta o controlador).
Exemplo de referência: `src/modules/discoveries/`.

## Regras

1. **Camadas.** Só o repo fala com o Drizzle. O serviço não conhece HTTP. O controlador valida (Zod) e passa
   ao serviço o mínimo (actor, ids, dados).
2. **DTOs partilhados.** Esquemas usados também por web/mobile vivem em `@pww/shared`; o `model.ts` reexporta-os
   e acrescenta só o que é exclusivo da API (queries, params).
3. **Identidade.** O membro vem SEMPRE do contexto (`{ member: true }`), nunca do corpo/URL. Recursos de outro
   membro devem dar 404 (não 403), para não revelar que existem.
4. **Erros.** `throw new AppError("CODIGO_EM_MAIUSCULAS", status, "Mensagem em português")`.
5. **Auditoria.** Escritas de negócio chamam `recordAudit` (`src/libs/audit.ts`) com antes/depois.
6. **Estados.** Transições só pelas regras de `@pww/shared` (`canTransition`). Validação de descobertas nunca é
   automática: só operações aplica `verified`/`rejected`/etc.
7. **Listas** paginadas por cursor com UUID v7 (`id < cursor`, `order by id desc`).
8. **Datas** em ISO 8601; fuso de negócio `Africa/Luanda`.
9. **Schema da BD** em `packages/db/src/tables/<schema>/`. Depois de alterar: `bun run db:generate` na raiz.
10. Registar o controlador em `src/app.ts` dentro do grupo `/api/v1`.

## Verificação

`bun run lint && bun run typecheck && bun run test` (na raiz).
