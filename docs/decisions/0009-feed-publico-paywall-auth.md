# ADR 0009 — Feed público, paywall de dados e autenticação

Estado: aceite · Data: 11/12/2026

## Feed como página inicial (`/`)

- Qualquer pessoa vê o feed sem conta (como numa rede social). Guardar, "Interessa-me", seguir, candidatar-se e
  desbloquear pedem sessão: abre um diálogo de entrada e a acção é executada depois de entrar (`useRequireAuth`).
- O feed é de **descobertas**, não uma rede social genérica (regra inegociável 2): publicações = descobertas
  verificadas, relatórios e missões; interacções = interesse, guardar, partilhar, seguir.
- Interactividade: separadores (Para ti, Recentes, Verificadas, Relatórios, Missões), filtros por categoria e pesquisa
  na URL (`?tab=&cat=&q=`), destaques, scroll infinito, novas publicações "ao vivo", convite suave para criar conta.
- O painel do membro passou para `/dashboard`; a área `_app` exige sessão.

## Paywall (`/d/$id`)

- Público: título, resumo, região, categoria, número de evidências e o **Proof of Discovery** (quem verificou e quando).
- Protegido (desbloqueio individual ou **Plano Business**): detalhes, dados recolhidos, evidências, fontes e contactos
  autorizados. Sem acesso mostram-se **apenas formas esbatidas** — os dados reais nunca chegam ao browser. Em produção
  a API só devolve a parte protegida a quem tem direito (verificação no servidor).
- **Missões nunca têm paywall** (regras 9–10: não cobrar a membros para aceder a missões).
- Contactos só com autorização do titular (regra 11); o selo "Autorizado pelo titular" é obrigatório.
- Checkout em modo demonstração: Multicaixa Express, referência ou cartão — não pede nem guarda dados de pagamento.

## Autenticação (`/login`, `/signup`, `/recover`)

- Google, Apple e TikTok + e-mail/palavra-passe. Em demonstração, a sessão vive no browser
  (`features/session.ts`); com o Better Auth troca-se só esse ficheiro (`signIn.social({ provider })`).
- `redirect` só aceita caminhos internos (`safeRedirect`) — sem redireccionamentos abertos.
- Recuperação responde igual exista ou não a conta (não revela e-mails registados).

## Estados globais

- `BrandLoader` (sempre centrado), `NotFound` (404 "4?4") e `ErrorView` (tentar de novo + detalhes técnicos)
  em `apps/web/src/components/app/States.tsx`, ligados no router. A landing tem o seu 404.

## Actualização — feed profissional (inspirado em LinkedIn, Facebook, Pinterest e X)

- **Três vistas** (escolha guardada): Lista (LinkedIn/Facebook), Grelha masonry (Pinterest), Compacta (X).
- **Reacções com significado** (não "likes"): Interessa-me · Útil · **Confirmo** (corroborar uma descoberta —
  sinal para a equipa de verificação) · **Quero comprar** (sinal de procura). Resumo "Rosa, Joel e 126 outros".
- **Perguntas ao autor** antes de comprar, em fio, com resposta destacada. Regra anti-fraude: telefones, e-mails,
  WhatsApp e redes são bloqueados nas perguntas públicas (os contactos fazem parte dos dados desbloqueados).
- **Colecções** para guardar (estilo Pinterest) e página `/saved`. **Repost com comentário** (estilo X).
- **Partilha externa**: WhatsApp, LinkedIn, X, Facebook e copiar link.
- **Contexto social** por cima do post ("X e mais 2 da tua rede…", "Em alta em Benguela"), avatar com **anel de
  credibilidade**, seguir sem sair do feed, hashtags que ligam às páginas programáticas, "Não me interessa" com desfazer.
- **Galeria de evidências** em ecrã inteiro (lightbox); sem acesso, esbatida com convite a desbloquear.
- **Atalhos de teclado**: J/K navegar, L reagir, O/Enter abrir, / pesquisar, ? ajuda.
- Colunas: cartão de perfil com capa e números (esquerda); Em alta, quem seguir, novidades da rede e missões (direita).
