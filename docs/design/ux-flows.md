# Fluxos UX

Estratégia: **design → protótipo → validação → implementação**. Desenhar os fluxos antes das páginas.

## Fluxos principais

1. Criar conta e entrar na rede.
2. Completar perfil e receber o Member ID (`PWW-ANG-000128`).
3. Explorar uma oportunidade.
4. Submeter uma descoberta independente.
5. Candidatar-se a uma missão.
6. Executar uma missão e enviar evidências.
7. Consultar o cartão digital.
8. Usar a IA para preparar uma investigação.

## Quick Capture — fluxo oficial

> Registar primeiro, completar depois. Não obrigar o membro a preencher um formulário longo quando está no terreno.

| Momento           | O quê                                                                                                       | API                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **1. Capturar**   | Título, descrição breve, categoria, localização. Pode guardar logo (rascunho).                              | `POST /api/v1/discoveries` (idempotente por `clientId`)       |
| **2. Enriquecer** | Fotografias, documentos, contactos autorizados, fontes, método de recolha.                                  | `PATCH /api/v1/discoveries/:id` (+ evidências)                |
| **3. Validar**    | A plataforma verifica dados e evidências. A IA ajuda a encontrar lacunas; a validação **não** é automática. | `POST /:id/submit`, depois `POST /:id/transition` (operações) |

Ecrã mobile (conceito): "Nova descoberta · Quick Capture · **O que descobriste?** Regista o essencial agora. Podes
adicionar mais detalhes depois." — Título (ex.: _Produtores locais de café_) · Categoria · Descrição breve ("O que
encontraste? Porque pode ser importante?") · Localização (GPS do dispositivo ou manual) · Evidências (opcional:
fotografias, vídeos ou documentos).

Para **registar** (sair de rascunho) são obrigatórios título, categoria e descrição breve
(`DiscoverySubmitRequirements`). Evidências e localização são opcionais.

### Offline

O mobile gera o `clientId` (UUID) no momento da captura e guarda o rascunho localmente. Quando houver ligação,
sincroniza com `POST /discoveries`; reenviar o mesmo `clientId` devolve o registo existente (sem duplicados).

## Entregáveis da primeira fase de design

| Entrega             | Resultado                        |
| ------------------- | -------------------------------- |
| Design tokens       | Cores, tipografia, espaçamento   |
| UI Kit              | Botões, inputs, cards, estados   |
| Web — Foundation    | Dashboard e navegação            |
| Mobile — Foundation | Home e navegação                 |
| Mobile — Field      | Registar descoberta e evidências |
| Identity            | Cartão digital e QR              |
| AI                  | Interface do assistente          |
| Prototype           | Fluxos navegáveis para validação |

Ordem: fechar identidade e tokens → fluxos no Figma → interfaces Web → interfaces Mobile → testar com utilizadores
reais → especificações para desenvolvimento.
