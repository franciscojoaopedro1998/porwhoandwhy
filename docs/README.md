# Documentação — POR WHO? & WHY?

> **Discover. Investigate. Create Value.** · Discovery Intelligence Network · Visão global, origem em Angola.

Fonte original: [`product/documento-base-original.md`](product/documento-base-original.md) (transcrição integral das
conversas de definição). Os documentos abaixo organizam esse conteúdo; **em caso de conflito, as decisões em
`decisions/` prevalecem**, depois `product/`, depois o original.

> **Direcção actual (14/12/2026):** [ADR 0012](decisions/0012-ponte-de-confianca.md): rede de verificação no
> terreno, ponte de confiança entre o bairro e quem compra, empresta ou apoia. Baseada na
> [pesquisa do bairro](research/2026-12-angola-bairro.md). Lê estes dois primeiro.

## Pesquisa — `research/`

| Documento                                                  | Conteúdo                                                                         |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [2026-12-angola-bairro.md](research/2026-12-angola-bairro.md) | Números de Angola (emprego, crédito, internet, pagamentos), cinco pessoas de um bairro, conclusões e validação pendente |

## Produto — `product/`

| Documento                                  | Conteúdo                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------ |
| [identidade.md](product/identidade.md)     | Nome, posicionamento, missão, visão, valores, personalidade, brand statement   |
| [produto.md](product/produto.md)           | Problema, solução, ciclo de valor, modelo de funcionamento, categorias         |
| [utilizadores.md](product/utilizadores.md) | Tipos de utilizador, Member Identity, cartão digital, credenciais, Welcome Kit |
| [verificacao.md](product/verificacao.md)   | Proof of Discovery: evidências e estados de verificação                        |
| [ia.md](product/ia.md)                     | POR WHO? & WHY? AI — módulos e regras                                          |
| [negocio.md](product/negocio.md)           | Modelo de negócio, parcerias e investimento, eventos e Field Network           |
| [roadmap.md](product/roadmap.md)           | MVP por fases, prioridades P0–P2, primeiro piloto, critérios de sucesso        |
| [regras.md](product/regras.md)             | Regras inegociáveis, segurança e confiança, instruções à equipa                |

## Design — `design/`

| Documento                                   | Conteúdo                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| [design-system.md](design/design-system.md) | Design System v1.0: cores, tipografia, regras de interface, componentes              |
| [navegacao.md](design/navegacao.md)         | Estrutura das áreas (pública, membro, organização, operações) e navegação web/mobile |
| [ux-flows.md](design/ux-flows.md)           | Fluxos principais, Quick Capture e entregáveis de design                             |

## Arquitectura — `architecture/`

| Documento                                   | Conteúdo                                                     |
| ------------------------------------------- | ------------------------------------------------------------ |
| [overview.md](architecture/overview.md)     | Monorepo, apps, packages, stack e comandos                   |
| [data-model.md](architecture/data-model.md) | Schemas Postgres, entidades e estados                        |
| [api.md](architecture/api.md)               | Convenções da API (Elysia 2), endpoints do módulo Discovery  |
| [i18n.md](architecture/i18n.md)             | Paraglide JS + TanStack Router (pt/en) e plano para o mobile |

## SEO — `seo/`

- [strategy.md](seo/strategy.md) — URLs e slugs, SSR, JSON-LD, SEO programático (categoria × província), sitemap e robots

## Decisões — `decisions/` (ADR)

| #                                                      | Decisão                                                               |
| ------------------------------------------------------ | --------------------------------------------------------------------- |
| [0001](decisions/0001-bun-workspaces.md)               | Bun + bunx apenas; Bun workspaces sem Turborepo                       |
| [0002](decisions/0002-elysia-2-rc.md)                  | API em Elysia 2 (`@rc`) com Zod via Standard Schema                   |
| [0003](decisions/0003-drizzle-1-rc.md)                 | Drizzle 1.0 (`@rc`): `bun-sql` em runtime, `pg` para o drizzle-kit    |
| [0004](decisions/0004-web-tanstack-start-paraglide.md) | Web e landing em TanStack Start + Paraglide + shadcn/ui               |
| [0005](decisions/0005-mobile-expo.md)                  | Mobile em Expo (React Native), Field-first                            |
| [0006](decisions/0006-autenticacao-temporaria.md)      | Autenticação temporária (dev) até ao Better Auth                      |
| [0007](decisions/0007-landing-separada.md)             | Landing em `apps/landing`, separada da app                            |
| [0008](decisions/0008-direccao-de-design.md)           | Web + Mobile, design first, Hybrid, Field-first, Quick Capture, Light |
| [0009](decisions/0009-feed-publico-paywall-auth.md) | Feed público como página inicial, paywall de dados, autenticação social |
| [0010](decisions/0010-perfis-grupos-organizacoes-legal-seo.md) | Perfis com credibilidade, grupos, organizações, consentimentos, eliminação de conta e SEO |
| [0011](decisions/0011-venda-institucional-de-dados.md) | Venda institucional: relatório PDF com carimbo, autenticidade, e-mail, entrega e avaliação |
| [0012](decisions/0012-ponte-de-confianca.md) | **Reposicionamento:** rede de verificação no terreno, fichas verificadas primeiro, missões só de verificação, regras do bairro, funcionalidades congeladas |
| [0013](decisions/0013-formularios-pagos.md) | **Formulários pagos:** qualquer membro cria, paga à plataforma, mínimo 200 Kz por resposta, taxa 15%, respostas só de membros com telefone e BI verificados, aprovação em 72 h |
| [0014](decisions/0014-missoes-das-empresas.md) | **Missões das empresas:** pedido com requisitos, entregas e prazo, pagamento antes de publicar, valor por vaga calculado, uma correspondência por vaga aceite acompanhada pela empresa |
