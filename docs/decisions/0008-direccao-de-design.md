# ADR 0008 — Direcção de produto e design

Estado: aceite · Data: 11/12/2026 (decisões tomadas nas sessões de definição — ver documento-base)

| Decisão           | Escolha                                                                               |
| ----------------- | ------------------------------------------------------------------------------------- |
| Onde começamos    | **Web + Mobile** em paralelo (dois produtos, uma identidade, uma plataforma)          |
| Primeira entrega  | **Design** (design system, UI e protótipo) antes do backend completo                  |
| Direcção visual   | **Hybrid** — editorial na identidade, inteligência visual nos dashboards e pesquisas  |
| Prioridade mobile | **Field-first** — pesquisa, câmara, evidências, localização e missões                 |
| Captura           | **Quick Capture** — registar primeiro, completar depois                               |
| Tema              | **Light** — branco como superfície, preto para estrutura, teal para acções e destaque |

Consequências: o primeiro módulo de dados é Discovery; os estados incluem `draft`; o mobile guarda rascunhos offline
com `clientId`; o tema escuro fica preparado mas inactivo.

## Actualização (11/12/2026) — tema escuro activo

- O tema escuro passa a estar disponível na web e na landing, com escolha **Claro / Escuro / Sistema** (web) ou
  alternância (landing). O padrão continua a ser **Claro**; a escolha fica guardada no browser (`pww-theme`).
- Um script no `<head>` aplica o tema antes da pintura (sem "flash"). Implementação: `src/lib/theme.tsx`.
- Token `ink`: superfícies que ficam escuras nos dois temas (cartão de membro, secção IA, rodapé).
