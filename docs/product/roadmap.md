# Roadmap e MVP

> **Actualização 14/12/2026 ([ADR 0012](../decisions/0012-ponte-de-confianca.md)):** antes de qualquer fase vem a
> **Fase 0 — Validação**: 10 conversas no terreno e **uma missão paga por um cliente externo até 28/02/2027**. Depois,
> a ordem passa a ser: Auth + Member ID → Quick Capture offline e evidências (P0) → Fichas verificadas de
> produtores e negócios → Missões de verificação e pagamentos a exploradores → resto. A IA, o feed social, o paywall e os grupos ficam
> congelados. Onde esta página contradisser o ADR 0012, prevalece o ADR.

Não construir todo o ecossistema de uma vez. O primeiro produto valida se conseguimos ligar **descobridores,
compradores e oportunidades reais**.

## Fases

| Fase                  | Âmbito                                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1 — Foundation**    | Identidade visual · website institucional (landing) · autenticação · perfis · organizações · sistema de membros · cartão digital e QR · dashboard básico |
| **2 — Discovery**     | Publicação de descobertas · categorias · upload de evidências · localização opcional · histórico · estados de validação · pesquisa e filtros             |
| **3 — Missions**      | Criação de missões · orçamentos · candidaturas · atribuição · submissão de resultados · revisão · aceitação · registo de pagamentos                      |
| **4 — AI**            | Assistente de pesquisa · ajuda a criar descobertas · preparação de missões · organização de evidências · detecção de inconsistências · relatórios        |
| **5 — Field Network** | Credenciais · missões presenciais · captura offline · sincronização · eventos · equipas · Welcome Kit                                                    |
| **6 — Growth**        | Organizações e parceiros · relatórios avançados · inteligência colectiva · novos mercados · programas institucionais · expansão internacional            |

**Prioridade:** lançar uma versão funcional com descobertas independentes, missões, membros e validação básica
**antes** de investir numa IA complexa.

## Prioridades de interface

| Prioridade | Interface / módulo     | Plataforma   |
| ---------- | ---------------------- | ------------ |
| P0         | Login e registo        | Web + Mobile |
| P0         | Dashboard inicial      | Web + Mobile |
| P0         | Quick Capture          | Mobile + Web |
| P0         | My Discoveries         | Web + Mobile |
| P0         | Detalhe e evidências   | Web + Mobile |
| P1         | Explorar oportunidades | Web + Mobile |
| P1         | Missões                | Web + Mobile |
| P1         | Cartão digital e QR    | Mobile + Web |
| P2         | AI Research Assistant  | Web + Mobile |
| P2         | Gestão de organizações | Web          |

## Sprint 01 — Product Design Foundation

| Etapa | Trabalho              | Resultado                          |
| ----- | --------------------- | ---------------------------------- |
| 01    | Brand & Design Tokens | Identidade visual                  |
| 02    | UX Architecture       | Fluxos e navegação                 |
| 03    | Web UI                | Interface web                      |
| 04    | Mobile UI             | Interface mobile                   |
| 05    | Prototype             | Protótipo navegável                |
| 06    | Design Handoff        | Especificação para desenvolvimento |

A validação do design acontece antes de desenvolver o backend completo. **Próximo artefacto:** protótipo navegável
completo dos fluxos de membro — onboarding, dashboard, Quick Capture, detalhe da descoberta, evidências e cartão de
identidade.

## Primeira etapa técnica — estado

Primeiro módulo de dados: **Discovery** (título, descrição, categoria, localização, autor, data de observação,
evidências, fontes, estado de validação, histórico). O rascunho pode ser guardado localmente no mobile e sincronizado
quando houver ligação.

- [x] Monorepo (Bun workspaces), apps `api`, `web`, `landing`, `mobile`, packages partilhados
- [x] Design tokens v1.0 (web + mobile)
- [x] Schema `discovery` + `members` + `core` (Drizzle)
- [x] API: Quick Capture idempotente, enriquecer, submeter, transições de revisão, histórico
- [x] i18n pt/en na web e na landing
- [ ] Better Auth + onboarding + Member ID (ver ADR 0006)
- [ ] Upload de evidências (S3 com URLs pré-assinadas)
- [ ] Mobile: Quick Capture com rascunho offline e sincronização
- [x] Web (modo demonstração): visão geral, descobrir, missões, as minhas descobertas, Quick Capture, detalhe com Proof of Discovery, assistente, identidade com QR e página pública de verificação
- [x] Tema escuro (web e landing)

**Critério de conclusão:** uma pessoa abre a aplicação, regista uma descoberta rapidamente, guarda o rascunho, volta a
completá-lo e acompanha o seu estado. A mesma descoberta fica disponível na Web.

## Primeiro piloto

Começar em Angola, com uma missão real e um comprador identificado. Possível piloto: a **Yennda** como cliente-piloto
independente para mapear e qualificar operadores, experiências e serviços turísticos numa região — identificar
operadores, confirmar actividade, recolher serviços, verificar localização, obter contactos profissionais autorizados,
confirmar interesse e entregar uma base de informação estruturada.

O piloto precisa de: cliente identificado · problema real · orçamento · região definida · critérios de aceitação ·
participantes · prazo · entrega mensurável. A Yennda é só o primeiro caso de validação — o produto **não** é uma
ferramenta exclusiva de turismo.

## Medida de sucesso

> O sucesso do primeiro lançamento não será medido pelo número de funcionalidades. Será medido pela capacidade de
> transformar uma descoberta numa oportunidade real e aceite por alguém que precisa dela.

A primeira versão tem de provar três coisas: alguém consegue descobrir, registar e apresentar uma oportunidade; outra
pessoa consegue encontrar e avaliar essa informação; existe uma forma clara de transformar a descoberta em valor.
