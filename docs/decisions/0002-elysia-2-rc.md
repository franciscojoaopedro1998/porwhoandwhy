# ADR 0002 — API em Elysia 2 (rc)

Estado: aceite · Data: 11/12/2026

Seguimos a documentação "next" do Elysia (https://next.elysiajs.com/quick-start/): `elysia@rc` (2.0.0-rc.9 à data)
e plugins com o mesmo tag no escopo `@elysia/*` (`@elysia/cors@rc`, `@elysia/openapi@rc`, `@elysia/eden@rc`).

- **Estrutura:** vertical slice do Wawera — `modules/<m>/<m>.{model,repo,service,controller}.ts` + `index.ts`. A doc
  do Elysia usa `routes/<feature>/{index,service,model}.ts`; acrescentamos o `repo` para isolar o Drizzle.
- **Validação:** Zod via Standard Schema (suportado pelo Elysia 2) em vez de TypeBox (`t`), porque os mesmos esquemas
  são usados por web e mobile (`@pww/shared`).
- **Macros:** no Elysia 2 os macros usam `derive` (o `resolve` foi removido).
- **Cliente:** Eden Treaty em `@pww/api-client` com `type App` exportado de `apps/api/src/app.ts`.
- **Fallback** se o rc bloquear: `elysia@1.4.x` estável com plugins 1.4.
