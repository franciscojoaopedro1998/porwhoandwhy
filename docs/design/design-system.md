# Design System v1.0

**Direcção:** Hybrid (editorial na identidade, inteligência visual nos dashboards e pesquisas) · **Light theme** ·
**Mobile Field-first** · **Quick Capture**. Estilo: _Premium Editorial Minimalism + Modern Intelligence_.

> Princípio visual: editorial na apresentação, inteligente na organização e simples na utilização.

Implementação: `packages/design-tokens/src/index.ts` (fonte), espelhado em `apps/web/src/styles.css`,
`apps/landing/src/styles.css` e `apps/mobile/src/constants/theme.ts`.

Símbolo "O Fio": geometria em `packages/design-tokens/src/logo.ts`, componente React partilhado em
`packages/brand/src/BrandMark.tsx` (web e landing).

## Evitar

Aparência de app financeira genérica · visual de marketplace · estética de rede social · excesso de gradientes ·
ilustrações infantis · interfaces carregadas · elementos futuristas exagerados.

## Cores

| Nome           | Hex       | Uso                                                     |
| -------------- | --------- | ------------------------------------------------------- |
| Obsidian       | `#101010` | Marca, títulos, estrutura, superfícies escuras          |
| Pure White     | `#FFFFFF` | Fundo principal e contraste                             |
| Discovery Teal | `#00C7B7` | Acções, descoberta, estados activos — **com moderação** |
| Graphite       | `#252525` | Painéis e superfícies secundárias escuras               |
| Soft Grey      | `#F4F5F5` | Fundos de conteúdo (fundo secundário)                   |
| Muted Grey     | `#858B8B` | Texto secundário e metadados                            |

Notas de acessibilidade: o teal puro sobre branco não tem contraste AA para texto pequeno — para texto usar
`teal-ink` (`#00A396`) ou teal como fundo com texto Obsidian. O estado nunca é comunicado só pela cor (sempre com
rótulo).

## Tipografia

| Elemento                                         | Fonte                        |
| ------------------------------------------------ | ---------------------------- |
| Títulos                                          | Manrope (alternativa: Geist) |
| Texto                                            | Inter                        |
| IDs e dados (`PWW-ANG-000128`, `PWW-DISC-00128`) | JetBrains Mono               |
| Ícones                                           | Lucide, traço simples        |

## Regras de interface

| Elemento                     | Padrão v1.0                  |
| ---------------------------- | ---------------------------- |
| Espaçamento base             | 4 px                         |
| Botões                       | Altura mínima 44 px          |
| Inputs                       | Altura 48–52 px              |
| Cards                        | Raio 12 px (cantos 10–14 px) |
| Bordas                       | 1 px, discretas              |
| Sombras                      | Muito suaves                 |
| Animações                    | Curtas e funcionais          |
| Fundo principal / secundário | `#FFFFFF` / `#F4F5F5`        |

## Princípios de design

Clareza antes de decoração · uma acção principal por ecrã · informação verificável e rastreável · interface acessível
em telemóveis · poucos passos para tarefas frequentes.

## Princípios de experiência

1. Uma acção principal por ecrã.
2. Poucos passos para submeter uma descoberta.
3. Linguagem acessível.
4. Navegação consistente.
5. Excelente experiência mobile.
6. Captura offline quando necessário.
7. Feedback claro sobre o estado das submissões.
8. Acessibilidade.
9. Carregamento rápido.
10. Adaptável a diferentes níveis de literacia digital.

O utilizador não precisa de conhecer termos como "inteligência colectiva", "validação documental" ou "pipeline de
investigação" — esses processos acontecem nos bastidores.

## Biblioteca de componentes

Buttons · Inputs · Search · Cards · Navigation · Tabs · Dialogs · Dropdowns · Badges · Avatars · **QR Identity Card** ·
**Discovery Card** · **Mission Card** · **Evidence Gallery** · Profile Components · Data Tables · Empty States ·
Loading States.

Cada componente tem estados hover, focus, disabled, loading e error, quando aplicável.

**Partilha web/mobile:** não partilhamos componentes visuais entre React e React Native. Partilhamos tokens, regras,
tipos, validações e lógica de negócio; as interfaces são nativas em cada plataforma.

### Exemplos de conteúdo (conceito)

- Botões: "Nova descoberta", "Explorar oportunidades", "Ver missão".
- Cartão de oportunidade: badge _Verificada_ · `PWW-DISC-00128` · "Produtores locais de café" · "Identificação de
  pequenos produtores e potenciais fornecedores para o mercado regional." · Huambo, Angola · "Ver descoberta".
- Cartão de membro: _ACTIVE_ · DISCOVERY NETWORK MEMBER · nome · "Explorer · Angola" · MEMBER REFERENCE
  `PWW-ANG-000128` · Verified identity · Member since 2026.

## Tema escuro

| Token | Claro | Escuro |
|---|---|---|
| background | `#FFFFFF` | `#101010` (Obsidian) |
| card | `#FFFFFF` | `#171717` |
| muted | `#F4F5F5` | `#1A1A1A` |
| border | `#E4E6E6` | `#2A2A2A` |
| foreground | `#101010` | `#F4F5F5` |
| teal-ink (texto teal) | `#00A396` | `#2FD8C9` |
| ink (superfícies sempre escuras) | `#101010` | `#161616` |

O teal `#00C7B7` mantém-se igual nos dois temas para acções e destaques.
