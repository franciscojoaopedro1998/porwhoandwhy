# Estratégia de SEO (incl. SEO programático)

Objectivo: quem pesquisa em Angola por **fornecedores, oportunidades, preços, turismo, necessidades… numa província**
encontra páginas da rede — com resumo público e verificação — e converte em conta ou desbloqueio.

## 1. Arquitectura de URLs (slugs estáveis)

| Tipo | URL | Indexa | Origem do slug |
|---|---|---|---|
| Feed | `/` | sim | — |
| Publicação (descoberta/relatório) | `/d/<titulo>-<nº ref>` | sim | `publicationSlug(title, ref)` |
| Perfil | `/u/<nome>` | sim | `memberSlug(name)`, editável nas Definições |
| Grupo de pesquisa | `/g/<nome>` | sim | `slugify(name)` |
| Hub | `/explore` | sim | — |
| Categoria | `/explore/<categoria>` | se ≥ 1 publicação | `CATEGORY_SLUGS` (pt, canónicos) |
| Categoria × província | `/explore/<categoria>/<provincia>` | se ≥ 1 publicação | idem + `provinceSlug` |
| Província | `/regions/<provincia>` | se ≥ 1 publicação | 21 províncias (`ANGOLA_PROVINCES`) |
| Legais | `/terms`, `/privacy` | sim | — |
| Pesquisa, painel, conta | `/search`, `/dashboard`, `/settings`… | **não** (`noindex` + robots) | — |

- Inglês em `/en/...` (mesmos slugs); `hreflang` pt-AO / en / x-default em cada página e no sitemap.
- Links antigos por id (`/d/f-117`) → **301** para o slug canónico (loader da rota).
- Os slugs vêm de `@pww/shared` (`slug.ts`) — a API usa o mesmo código ao registar (`discoveries.slug`).

## 2. Renderização

- Rotas públicas têm **loader** (SSR): conteúdo e `<head>` saem no HTML do servidor.
- `lib/seo.ts`: título (≤ 60), descrição (≤ 160), canónico, hreflang, Open Graph, Twitter e JSON-LD.

## 3. Dados estruturados (JSON-LD)

| Página | Tipos |
|---|---|
| Feed | `WebSite` (com `SearchAction` → caixa de pesquisa no Google), `Organization` |
| Publicação | `Article`/`Report` com **`isAccessibleForFree: false` + `hasPart` (`.paywalled`)**, `BreadcrumbList` |
| Perfil | `ProfilePage` + `Person`, `BreadcrumbList` |
| Grupo | `Organization` com `member`, `BreadcrumbList` |
| Programáticas | `ItemList`, `FAQPage`, `BreadcrumbList` |

O paywall segue a orientação do Google para conteúdo pago: o bloco protegido é declarado (`hasPart`), por isso
não é tratado como *cloaking*. Os dados protegidos nunca são enviados ao browser sem acesso.

## 4. SEO programático

Modelo único (`components/seo/ProgrammaticPage.tsx`):
1. **H1 com a intenção**: "Fornecedores e produtores em Benguela".
2. **Introdução gerada** com números reais (publicações, exploradores).
3. **Números** (publicações, verificadas, missões, exploradores) + data de actualização.
4. **Lista de publicações** (resumos públicos).
5. **Ligações internas**: a mesma categoria noutras províncias; outros temas na mesma província; hub `/explore`.
6. **FAQ** gerada (mesmo texto no ecrã e no `FAQPage`).

Regras de qualidade:
- **Anti-thin content**: `MIN_ITEMS_TO_INDEX` (hoje 1; subir para 3–5 quando houver volume) — abaixo disso, `noindex`
  e fora do sitemap.
- Só se geram combinações a partir de dados reais; nunca texto de enchimento.
- Cada página tem pelo menos 3 ligações internas para páginas relacionadas.

Padrões de pesquisa visados (pt-AO): "fornecedores de <produto> em <província>", "preços de <produto> em Luanda",
"oportunidades de negócio em <província>", "turismo em <província>", "<problema> em <município>".

## 5. Rastreio

- `/sitemap.xml` (rota de servidor): estáticas, publicações, perfis, grupos e programáticas indexáveis, com hreflang.
- `/robots.txt`: permite o público; bloqueia painel, conta, convites e pesquisa (pt e en).

## 6. Próximos passos

- Imagens Open Graph geradas por publicação/perfil (título + selo de verificação).
- `VITE_SITE_URL` com o domínio final; registar no Google Search Console e Bing Webmaster.
- Métricas: impressões por tipo de página, CTR das programáticas, conversão orgânica → conta/desbloqueio.
- Quando o volume crescer: paginação nas programáticas (`?page=`), sitemaps por tipo (índice de sitemaps).
