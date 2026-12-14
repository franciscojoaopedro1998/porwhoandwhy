# ADR 0006 — Autenticação temporária até ao Better Auth

Estado: aceite (temporário) · Data: 11/12/2026

Para desenvolver o módulo Discovery antes da autenticação, o plugin `apps/api/src/plugins/member.ts` resolve o membro
a partir do cabeçalho `X-Member-Id` **apenas fora de produção**. Em produção responde sempre 401.

Próximo passo (Fase 1): Better Auth (como no Wawera) com schema `auth`; ao completar o perfil, criar o registo em
`members.members` com `ref` gerada por `nextMemberRef(country)`. O macro `{ member: true }` passa a ler a sessão; os
controladores não mudam.
